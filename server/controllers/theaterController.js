import Theater from '../models/Theater.js';
import Show from '../models/Show.js';
import Seat from '../models/Seat.js';
import Booking from '../models/Booking.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';
import escapeRegex from '../utils/escapeRegex.js';

/**
 * @desc    Get all theaters (optionally filtered by city)
 * @route   GET /api/theaters
 * @access  Public
 */
export const getTheaters = asyncHandler(async (req, res) => {
  const { city, activeOnly } = req.query;
  const filter = {};

  if (city && city !== 'All') {
    filter.city = new RegExp(`^${escapeRegex(city.trim())}$`, 'i');
  }

  if (activeOnly === 'true') {
    filter.isActive = true;
  }

  const theaters = await Theater.find(filter).sort({ city: 1, name: 1 });

  res.status(200).json({
    success: true,
    count: theaters.length,
    theaters,
  });
});

/**
 * @desc    Get single theater by ID
 * @route   GET /api/theaters/:id
 * @access  Public
 */
export const getTheaterById = asyncHandler(async (req, res) => {
  const theater = await Theater.findById(req.params.id);

  if (!theater) {
    res.status(404);
    throw new Error('Theater not found.');
  }

  res.status(200).json({
    success: true,
    theater,
  });
});

/**
 * @desc    Create a new theater with screens
 * @route   POST /api/theaters
 * @access  Private/Admin
 */
export const createTheater = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (typeof payload.facilities === 'string') {
    payload.facilities = payload.facilities
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);
  }

  const theater = await Theater.create(payload);

  res.status(201).json({
    success: true,
    message: 'Theater created successfully.',
    theater,
  });
});

/**
 * @desc    Update a theater and its screens
 * @route   PUT /api/theaters/:id
 * @access  Private/Admin
 */
export const updateTheater = asyncHandler(async (req, res) => {
  const theater = await Theater.findById(req.params.id);

  if (!theater) {
    res.status(404);
    throw new Error('Theater not found.');
  }

  const allowedFields = ['name', 'city', 'address', 'facilities', 'screens', 'isActive'];
  const payload = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      payload[field] = req.body[field];
    }
  });

  if (typeof payload.facilities === 'string') {
    payload.facilities = payload.facilities
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);
  }

  const updated = await Theater.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Theater updated successfully.',
    theater: updated,
  });
});

/**
 * @desc    Delete a theater (blocks if confirmed bookings exist)
 * @route   DELETE /api/theaters/:id
 * @access  Private/Admin
 */
export const deleteTheater = asyncHandler(async (req, res) => {
  const theater = await Theater.findById(req.params.id);

  if (!theater) {
    res.status(404);
    throw new Error('Theater not found.');
  }

  const activeBookings = await Booking.countDocuments({
    theater: theater._id,
    bookingStatus: 'confirmed',
  });

  if (activeBookings > 0) {
    res.status(400);
    throw new Error(
      'Cannot delete a theater with confirmed bookings. Mark it inactive instead.'
    );
  }

  const shows = await Show.find({ theater: theater._id }).select('_id');
  const showIds = shows.map((s) => s._id);

  if (showIds.length > 0) {
    await Seat.deleteMany({ show: { $in: showIds } });
    await Booking.deleteMany({ show: { $in: showIds } });
    await Show.deleteMany({ theater: theater._id });
  }

  await theater.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Theater deleted successfully.',
  });
});
