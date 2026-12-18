import Booking from '../models/Booking.js';
import Show from '../models/Show.js';
import Seat from '../models/Seat.js';
import Payment from '../models/Payment.js';
import { runWithOptionalTransaction } from '../config/db.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';
import generateBookingId from '../utils/generateBookingId.js';
import { releaseExpiredShowLocks } from './showController.js';

const SEAT_LOCK_DURATION_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Helper to compute full Show Date + Time as a Date object for cancellation checks.
 * Extracts UTC calendar date so server timezone offsets never shift YYYY-MM-DD dates.
 */
const parseShowDateTime = (showDate, showTime) => {
  const dateObj = new Date(showDate);
  const year = dateObj.getUTCFullYear();
  const month = dateObj.getUTCMonth();
  const day = dateObj.getUTCDate();

  if (!showTime) return new Date(year, month, day, 23, 59, 59, 999);

  const match = String(showTime)
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
  if (!match) return new Date(year, month, day, 23, 59, 59, 999);

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const meridiem = match[3]?.toUpperCase();

  if (meridiem === 'PM' && hours !== 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;

  return new Date(year, month, day, hours, minutes, 0, 0);
};

/**
 * @desc    Lock selected seats and create a pending booking
 * @route   POST /api/bookings
 * @access  Private
 */
export const createBooking = asyncHandler(async (req, res) => {
  const { showId, seatIds } = req.body;

  if (!Array.isArray(seatIds) || seatIds.length === 0) {
    res.status(400);
    throw new Error('Please select at least one seat.');
  }

  const uniqueSeatIds = [...new Set(seatIds.map(String))];
  if (uniqueSeatIds.length > 10) {
    res.status(400);
    throw new Error('You can book a maximum of 10 seats per transaction.');
  }

  const show = await Show.findById(showId);
  if (!show) {
    res.status(404);
    throw new Error('Show not found.');
  }

  if (show.status !== 'scheduled') {
    res.status(400);
    throw new Error('This show is not open for booking.');
  }

  const todayUtc = new Date();
  todayUtc.setUTCHours(0, 0, 0, 0);
  const showDayUtc = new Date(show.showDate);
  showDayUtc.setUTCHours(0, 0, 0, 0);
  if (showDayUtc < todayUtc) {
    res.status(400);
    throw new Error('Cannot book tickets for a past show date.');
  }

  const io = req.app.get('io');
  await releaseExpiredShowLocks(show._id, io);

  const lockExpiresAt = new Date(Date.now() + SEAT_LOCK_DURATION_MS);

  const booking = await runWithOptionalTransaction(async (session) => {
    const queryOptions = session ? { session } : {};

    // Release any prior abandoned pending booking by this same user on this show
    const priorPending = await Booking.find({
      user: req.user._id,
      show: show._id,
      bookingStatus: 'pending',
    }).session(session || null);

    if (priorPending.length > 0) {
      const priorIds = priorPending.map((b) => b._id);
      await Seat.updateMany(
        {
          show: show._id,
          status: 'locked',
          lockedBy: req.user._id,
        },
        {
          $set: { status: 'available', lockedBy: null, lockExpiresAt: null },
        },
        queryOptions
      );
      await Booking.updateMany(
        { _id: { $in: priorIds } },
        {
          $set: {
            bookingStatus: 'cancelled',
            paymentStatus: 'failed',
            cancelledAt: new Date(),
            cancellationReason: 'Superseded by new seat selection',
          },
        },
        queryOptions
      );
    }

    // Atomically lock seats only if they are currently available
    const lockResult = await Seat.updateMany(
      {
        _id: { $in: uniqueSeatIds },
        show: show._id,
        status: 'available',
      },
      {
        $set: {
          status: 'locked',
          lockedBy: req.user._id,
          lockExpiresAt,
        },
      },
      queryOptions
    );

    if (lockResult.matchedCount !== uniqueSeatIds.length) {
      if (!session) {
        await Seat.updateMany(
          {
            _id: { $in: uniqueSeatIds },
            show: show._id,
            status: 'locked',
            lockedBy: req.user._id,
            lockExpiresAt,
          },
          {
            $set: { status: 'available', lockedBy: null, lockExpiresAt: null },
          }
        );
      }

      const conflictError = new Error(
        'One or more selected seats are already booked or reserved by another customer.'
      );
      conflictError.statusCode = 409;
      throw conflictError;
    }

    const lockedSeats = await Seat.find({
      _id: { $in: uniqueSeatIds },
      show: show._id,
      lockedBy: req.user._id,
    }).session(session || null);

    if (lockedSeats.length !== uniqueSeatIds.length) {
      const error = new Error('Unable to verify locked seats. Please try again.');
      error.statusCode = 409;
      throw error;
    }

    const subtotalAmount = lockedSeats.reduce((sum, s) => sum + s.price, 0);
    const convenienceFee = Math.round(subtotalAmount * 0.05);
    const totalAmount = subtotalAmount + convenienceFee;

    const seatDetails = lockedSeats
      .map((s) => ({
        seatNumber: s.seatNumber,
        category: s.category,
        price: s.price,
      }))
      .sort((a, b) => a.seatNumber.localeCompare(b.seatNumber, undefined, { numeric: true }));

    const [createdBooking] = await Booking.create(
      [
        {
          bookingId: generateBookingId(),
          user: req.user._id,
          show: show._id,
          movie: show.movie,
          theater: show.theater,
          seats: lockedSeats.map((s) => s._id),
          seatDetails,
          subtotalAmount,
          convenienceFee,
          totalAmount,
          bookingStatus: 'pending',
          paymentStatus: 'pending',
          lockExpiresAt,
        },
      ],
      queryOptions
    );

    return createdBooking;
  }).catch((err) => {
    if (err.statusCode) {
      res.status(err.statusCode);
    }
    throw err;
  });

  if (io) {
    io.to(`show:${show._id}`).emit('seatsUpdated', { showId: String(show._id) });
  }

  const populatedBooking = await Booking.findById(booking._id)
    .populate('movie', 'title posterUrl duration language certificate')
    .populate('theater', 'name city address')
    .populate('show', 'showDate showTime screenName format');

  res.status(201).json({
    success: true,
    message: 'Seats locked for 10 minutes. Complete payment to confirm booking.',
    booking: populatedBooking,
  });
});

/**
 * @desc    Get authenticated user's bookings
 * @route   GET /api/bookings/my-bookings
 * @access  Private
 */
export const getMyBookings = asyncHandler(async (req, res) => {
  const now = new Date();
  await Booking.updateMany(
    {
      user: req.user._id,
      bookingStatus: 'pending',
      lockExpiresAt: { $lt: now },
    },
    {
      $set: { bookingStatus: 'expired', paymentStatus: 'failed' },
    }
  );

  const bookings = await Booking.find({ user: req.user._id })
    .populate('movie', 'title posterUrl duration language certificate')
    .populate('theater', 'name city address')
    .populate('show', 'showDate showTime screenName format status')
    .populate('payment', 'provider orderId paymentId status paidAt')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: bookings.length,
    bookings,
  });
});

/**
 * @desc    Get single booking details
 * @route   GET /api/bookings/:id
 * @access  Private
 */
export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('user', 'fullName email phone')
    .populate('movie', 'title posterUrl duration language certificate genre')
    .populate('theater', 'name city address')
    .populate('show', 'showDate showTime screenName format pricing')
    .populate('payment', 'provider orderId paymentId status paidAt amount');

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found.');
  }

  const isOwner = booking.user && String(booking.user._id) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You are not authorized to view this booking.');
  }

  res.status(200).json({
    success: true,
    booking,
  });
});

/**
 * @desc    Cancel a booking and release seats back to available
 * @route   PUT /api/bookings/:id/cancel
 * @access  Private
 */
export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate('show');

  if (!booking) {
    res.status(404);
    throw new Error('Booking not found.');
  }

  const isOwner = String(booking.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You are not authorized to cancel this booking.');
  }

  if (booking.bookingStatus === 'cancelled') {
    res.status(400);
    throw new Error('This booking is already cancelled.');
  }

  if (booking.bookingStatus === 'expired') {
    res.status(400);
    throw new Error('Expired bookings cannot be cancelled.');
  }

  if (booking.bookingStatus === 'confirmed' && req.user.role !== 'admin' && booking.show) {
    const showStart = parseShowDateTime(booking.show.showDate, booking.show.showTime);
    if (showStart <= new Date()) {
      res.status(400);
      throw new Error('Confirmed bookings cannot be cancelled after the show has started.');
    }
  }

  const { reason } = req.body;

  await runWithOptionalTransaction(async (session) => {
    const queryOptions = session ? { session } : {};
    const showId = booking.show?._id || booking.show;

    const seatReleaseFilter =
      booking.bookingStatus === 'confirmed'
        ? { _id: { $in: booking.seats }, show: showId, booking: booking._id }
        : { _id: { $in: booking.seats }, show: showId, status: 'locked', lockedBy: booking.user };

    await Seat.updateMany(
      seatReleaseFilter,
      {
        $set: {
          status: 'available',
          lockedBy: null,
          lockExpiresAt: null,
          booking: null,
        },
      },
      queryOptions
    );

    if (booking.paymentStatus === 'paid' && booking.payment) {
      await Payment.findByIdAndUpdate(
        booking.payment,
        { $set: { status: 'refunded' } },
        queryOptions
      );
      booking.paymentStatus = 'refunded';
    } else if (booking.paymentStatus === 'pending') {
      booking.paymentStatus = 'failed';
    }

    booking.bookingStatus = 'cancelled';
    booking.cancelledAt = new Date();
    booking.cancellationReason =
      reason?.trim() || (req.user.role === 'admin' ? 'Cancelled by administrator' : 'Cancelled by user');

    await booking.save(queryOptions);
  });

  const io = req.app.get('io');
  if (io) {
    const showId = booking.show._id || booking.show;
    io.to(`show:${showId}`).emit('seatsUpdated', { showId: String(showId) });
  }

  res.status(200).json({
    success: true,
    message:
      booking.paymentStatus === 'refunded'
        ? 'Booking cancelled and refund initiated. Seats released.'
        : 'Booking cancelled and seats released.',
    booking,
  });
});
