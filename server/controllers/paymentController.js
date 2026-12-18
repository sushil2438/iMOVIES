import crypto from 'crypto';
import Razorpay from 'razorpay';
import Booking from '../models/Booking.js';
import Payment from '../models/Payment.js';
import Seat from '../models/Seat.js';
import env, { hasRazorpayCredentials } from '../config/env.js';
import { runWithOptionalTransaction } from '../config/db.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

const releaseBookingSeats = async (booking, io) => {
  await Seat.updateMany(
    {
      _id: { $in: booking.seats },
      show: booking.show,
      status: 'locked',
      lockedBy: booking.user,
    },
    {
      $set: {
        status: 'available',
        lockedBy: null,
        lockExpiresAt: null,
        booking: null,
      },
    }
  );

  if (io) {
    io.to(`show:${booking.show}`).emit('seatsUpdated', { showId: String(booking.show) });
  }
};

/**
 * @desc    Create a payment order (Razorpay test mode if configured, else Simulated mode)
 * @route   POST /api/payments/create-order
 * @access  Private
 */
export const createPaymentOrder = asyncHandler(async (req, res) => {
  const { bookingId } = req.body;

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found.');
  }

  if (String(booking.user) !== String(req.user._id)) {
    res.status(403);
    throw new Error('You are not authorized to pay for this booking.');
  }

  if (booking.bookingStatus !== 'pending') {
    res.status(400);
    throw new Error(`Cannot initiate payment for a ${booking.bookingStatus} booking.`);
  }

  if (booking.lockExpiresAt && booking.lockExpiresAt < new Date()) {
    const io = req.app.get('io');
    await releaseBookingSeats(booking, io);
    booking.bookingStatus = 'expired';
    booking.paymentStatus = 'failed';
    await booking.save();

    res.status(410);
    throw new Error('Your seat reservation has expired. Please select your seats again.');
  }

  const useRazorpay = hasRazorpayCredentials();

  if (useRazorpay) {
    const razorpay = new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(booking.totalAmount * 100),
      currency: 'INR',
      receipt: booking.bookingId,
      notes: {
        bookingDbId: String(booking._id),
        userId: String(req.user._id),
      },
    });

    const payment = await Payment.create({
      booking: booking._id,
      user: req.user._id,
      amount: booking.totalAmount,
      currency: 'INR',
      provider: 'razorpay',
      orderId: order.id,
      status: 'created',
    });

    booking.payment = payment._id;
    await booking.save();

    return res.status(201).json({
      success: true,
      mode: 'razorpay',
      keyId: env.razorpayKeyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      paymentRecordId: payment._id,
      bookingId: booking.bookingId,
    });
  }

  const simOrderId = `sim_order_${crypto.randomBytes(8).toString('hex')}`;
  const payment = await Payment.create({
    booking: booking._id,
    user: req.user._id,
    amount: booking.totalAmount,
    currency: 'INR',
    provider: 'simulated',
    orderId: simOrderId,
    status: 'created',
  });

  booking.payment = payment._id;
  await booking.save();

  res.status(201).json({
    success: true,
    mode: 'simulated',
    orderId: simOrderId,
    amount: booking.totalAmount,
    currency: 'INR',
    paymentRecordId: payment._id,
    bookingId: booking.bookingId,
    notice: 'Simulated Payment Mode active (configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET for Razorpay test gateway).',
  });
});

/**
 * @desc    Verify payment signature (Razorpay) or simulated order token, then confirm seats
 * @route   POST /api/payments/verify
 * @access  Private
 */
export const verifyPayment = asyncHandler(async (req, res) => {
  const { bookingId, orderId, paymentId, signature, simulateOutcome } = req.body;

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found.');
  }

  if (String(booking.user) !== String(req.user._id)) {
    res.status(403);
    throw new Error('Unauthorized payment verification request.');
  }

  const payment = await Payment.findOne({
    booking: booking._id,
    orderId,
  });

  if (!payment) {
    res.status(404);
    throw new Error('Matching payment order not found.');
  }

  if (booking.bookingStatus === 'confirmed' && payment.status === 'paid') {
    return res.status(200).json({
      success: true,
      message: 'Payment already verified and booking confirmed.',
      booking,
    });
  }

  const io = req.app.get('io');

  if (booking.lockExpiresAt && booking.lockExpiresAt < new Date()) {
    await releaseBookingSeats(booking, io);
    booking.bookingStatus = 'expired';
    booking.paymentStatus = 'failed';
    await booking.save();
    payment.status = 'failed';
    payment.failureReason = 'Seat reservation expired before payment verification';
    await payment.save();

    res.status(410);
    throw new Error('Reservation expired before payment completed. Seats have been released.');
  }

  let isVerified = false;
  let resolvedPaymentId = paymentId || '';

  if (payment.provider === 'razorpay') {
    if (!orderId || !paymentId || !signature) {
      res.status(400);
      throw new Error('Missing Razorpay payment verification parameters.');
    }
    const expectedSignature = crypto
      .createHmac('sha256', env.razorpayKeySecret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    isVerified = expectedSignature === signature;
  } else if (payment.provider === 'simulated') {
    if (simulateOutcome === 'success' && orderId === payment.orderId) {
      isVerified = true;
      resolvedPaymentId = `sim_pay_${crypto.randomBytes(6).toString('hex')}`;
    } else {
      isVerified = false;
    }
  }

  if (!isVerified) {
    await releaseBookingSeats(booking, io);
    payment.status = 'failed';
    payment.failureReason =
      simulateOutcome === 'fail'
        ? 'Simulated payment failure triggered by user'
        : 'Payment signature verification failed';
    await payment.save();

    booking.bookingStatus = 'cancelled';
    booking.paymentStatus = 'failed';
    booking.cancellationReason = payment.failureReason;
    booking.cancelledAt = new Date();
    await booking.save();

    res.status(400);
    throw new Error('Payment failed or verification invalid. Reserved seats have been released.');
  }

  await runWithOptionalTransaction(async (session) => {
    const queryOptions = session ? { session } : {};

    const seatConfirm = await Seat.updateMany(
      {
        _id: { $in: booking.seats },
        show: booking.show,
        status: 'locked',
        lockedBy: req.user._id,
      },
      {
        $set: {
          status: 'booked',
          booking: booking._id,
          lockedBy: null,
          lockExpiresAt: null,
        },
      },
      queryOptions
    );

    if (seatConfirm.matchedCount !== booking.seats.length) {
      const err = new Error('Seats are no longer held by your session.');
      err.statusCode = 409;
      throw err;
    }

    payment.paymentId = resolvedPaymentId;
    payment.signature = signature || 'simulated_verified';
    payment.status = 'paid';
    payment.paidAt = new Date();
    await payment.save(queryOptions);

    booking.bookingStatus = 'confirmed';
    booking.paymentStatus = 'paid';
    booking.lockExpiresAt = null;
    await booking.save(queryOptions);
  }).catch((err) => {
    if (err.statusCode) {
      res.status(err.statusCode);
    }
    throw err;
  });

  if (io) {
    io.to(`show:${booking.show}`).emit('seatsUpdated', { showId: String(booking.show) });
  }

  const confirmedBooking = await Booking.findById(booking._id)
    .populate('movie', 'title posterUrl duration language certificate')
    .populate('theater', 'name city address')
    .populate('show', 'showDate showTime screenName format')
    .populate('payment', 'provider orderId paymentId status paidAt amount');

  res.status(200).json({
    success: true,
    message: 'Payment verified and tickets confirmed!',
    booking: confirmedBooking,
  });
});
