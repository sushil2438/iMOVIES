import Show from '../models/Show.js';
import Movie from '../models/Movie.js';
import Theater from '../models/Theater.js';
import Seat from '../models/Seat.js';
import Booking from '../models/Booking.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';
import { buildSeatsForShow } from '../utils/seatGenerator.js';

/**
 * Releases expired seat locks for a specific show and updates matching pending bookings.
 */
export const releaseExpiredShowLocks = async (showId, io = null) => {
  const now = new Date();
  const expiredSeats = await Seat.find({
    show: showId,
    status: 'locked',
    lockExpiresAt: { $lt: now },
  }).select('_id');

  if (expiredSeats.length === 0) {
    return 0;
  }

  const result = await Seat.updateMany(
    {
      show: showId,
      status: 'locked',
      lockExpiresAt: { $lt: now },
    },
    {
      $set: { status: 'available', lockedBy: null, lockExpiresAt: null },
    }
  );

  await Booking.updateMany(
    {
      show: showId,
      bookingStatus: 'pending',
      lockExpiresAt: { $lt: now },
    },
    {
      $set: { bookingStatus: 'expired', paymentStatus: 'failed' },
    }
  );

  if (io && result.modifiedCount > 0) {
    io.to(`show:${showId}`).emit('seatsUpdated', { showId: String(showId) });
  }

  return result.modifiedCount;
};

/**
 * @desc    Get shows with optional filters (movie, theater, city, date, status)
 * @route   GET /api/shows
 * @access  Public
 */
export const getShows = asyncHandler(async (req, res) => {
  const { movie, theater, city, date, status } = req.query;
  const filter = {};

  if (movie) {
    filter.movie = movie;
  }

  if (theater) {
    filter.theater = theater;
  }

  if (status && status !== 'all') {
    filter.status = status;
  } else if (!status) {
    filter.status = 'scheduled';
  }

  if (date) {
    const startOfDay = new Date(`${date}T00:00:00.000Z`);
    const endOfDay = new Date(`${date}T23:59:59.999Z`);
    filter.showDate = { $gte: startOfDay, $lte: endOfDay };
  }

  let shows = await Show.find(filter)
    .populate('movie', 'title posterUrl duration language certificate genre')
    .populate('theater', 'name city address facilities')
    .sort({ showDate: 1, showTime: 1 });

  if (city && city !== 'All') {
    const targetCity = city.trim().toLowerCase();
    shows = shows.filter((s) => s.theater?.city?.toLowerCase() === targetCity);
  }

  const showIds = shows.map((s) => s._id);
  const now = new Date();
  const seatStats = await Seat.aggregate([
    { $match: { show: { $in: showIds } } },
    {
      $group: {
        _id: '$show',
        totalSeats: { $sum: 1 },
        availableSeats: {
          $sum: {
            $cond: [
              {
                $or: [
                  { $eq: ['$status', 'available'] },
                  {
                    $and: [
                      { $eq: ['$status', 'locked'] },
                      { $lt: ['$lockExpiresAt', now] },
                    ],
                  },
                ],
              },
              1,
              0,
            ],
          },
        },
      },
    },
  ]);

  const statsMap = new Map(seatStats.map((item) => [String(item._id), item]));

  const enrichedShows = shows.map((show) => {
    const stat = statsMap.get(String(show._id));
    return {
      ...show.toObject(),
      availableSeats: stat ? stat.availableSeats : show.totalSeats,
      totalSeats: stat ? stat.totalSeats : show.totalSeats,
    };
  });

  res.status(200).json({
    success: true,
    count: enrichedShows.length,
    shows: enrichedShows,
  });
});

/**
 * @desc    Get single show along with its full seat layout
 * @route   GET /api/shows/:id
 * @access  Public
 */
export const getShowById = asyncHandler(async (req, res) => {
  const show = await Show.findById(req.params.id)
    .populate('movie', 'title posterUrl duration language certificate genre')
    .populate('theater', 'name city address screens facilities');

  if (!show) {
    res.status(404);
    throw new Error('Show not found.');
  }

  const io = req.app.get('io');
  await releaseExpiredShowLocks(show._id, io);

  const seats = await Seat.find({ show: show._id }).sort({ row: 1, column: 1 });

  res.status(200).json({
    success: true,
    show,
    seats,
  });
});

/**
 * @desc    Create a new movie show and generate all seats for its screen
 * @route   POST /api/shows
 * @access  Private/Admin
 */
export const createShow = asyncHandler(async (req, res) => {
  const { movie, theater, screenName, showDate, showTime, language, format, pricing } = req.body;

  const movieDoc = await Movie.findById(movie);
  if (!movieDoc) {
    res.status(404);
    throw new Error('Selected movie not found.');
  }

  const theaterDoc = await Theater.findById(theater);
  if (!theaterDoc) {
    res.status(404);
    throw new Error('Selected theater not found.');
  }

  const screen = theaterDoc.screens.find(
    (s) => s.name.toLowerCase() === screenName.trim().toLowerCase()
  );

  if (!screen) {
    res.status(400);
    throw new Error(`Screen "${screenName}" does not exist in ${theaterDoc.name}.`);
  }

  const normalizedPricing = {
    regular: Number(pricing.regular),
    premium: Number(pricing.premium),
    recliner: Number(pricing.recliner),
  };

  const show = await Show.create({
    movie: movieDoc._id,
    theater: theaterDoc._id,
    screenName: screen.name,
    showDate,
    showTime: showTime.trim(),
    language: language || movieDoc.language,
    format: format || '2D',
    pricing: normalizedPricing,
    totalSeats: screen.totalSeats,
  });

  const seatDocs = buildSeatsForShow({
    showId: show._id,
    rows: screen.rows,
    seatsPerRow: screen.seatsPerRow,
    pricing: normalizedPricing,
  });

  await Seat.insertMany(seatDocs);

  const populatedShow = await Show.findById(show._id)
    .populate('movie', 'title posterUrl duration language certificate')
    .populate('theater', 'name city address');

  res.status(201).json({
    success: true,
    message: `Show scheduled with ${seatDocs.length} seats generated.`,
    show: populatedShow,
  });
});

/**
 * @desc    Update show details or pricing
 * @route   PUT /api/shows/:id
 * @access  Private/Admin
 */
export const updateShow = asyncHandler(async (req, res) => {
  const show = await Show.findById(req.params.id);

  if (!show) {
    res.status(404);
    throw new Error('Show not found.');
  }

  const allowedFields = ['showDate', 'showTime', 'language', 'format', 'pricing', 'status'];
  const payload = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      payload[field] = req.body[field];
    }
  });

  const updated = await Show.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  })
    .populate('movie', 'title posterUrl duration language certificate')
    .populate('theater', 'name city address');

  if (req.body.pricing) {
    const { regular, premium, recliner } = req.body.pricing;
    if (regular) {
      await Seat.updateMany(
        { show: show._id, category: 'Regular', status: 'available' },
        { $set: { price: Number(regular) } }
      );
    }
    if (premium) {
      await Seat.updateMany(
        { show: show._id, category: 'Premium', status: 'available' },
        { $set: { price: Number(premium) } }
      );
    }
    if (recliner) {
      await Seat.updateMany(
        { show: show._id, category: 'Recliner', status: 'available' },
        { $set: { price: Number(recliner) } }
      );
    }
  }

  res.status(200).json({
    success: true,
    message: 'Show updated successfully.',
    show: updated,
  });
});

/**
 * @desc    Delete a show (if no confirmed bookings exist)
 * @route   DELETE /api/shows/:id
 * @access  Private/Admin
 */
export const deleteShow = asyncHandler(async (req, res) => {
  const show = await Show.findById(req.params.id);

  if (!show) {
    res.status(404);
    throw new Error('Show not found.');
  }

  const activeBookings = await Booking.countDocuments({
    show: show._id,
    bookingStatus: 'confirmed',
  });

  if (activeBookings > 0) {
    res.status(400);
    throw new Error(
      'Cannot delete a show with confirmed bookings. Cancel bookings or mark the show as cancelled.'
    );
  }

  await Seat.deleteMany({ show: show._id });
  await Booking.deleteMany({ show: show._id });
  await show.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Show deleted successfully.',
  });
});
