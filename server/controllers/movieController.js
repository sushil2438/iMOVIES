import Movie from '../models/Movie.js';
import Show from '../models/Show.js';
import Seat from '../models/Seat.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import Favorite from '../models/Favorite.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';
import escapeRegex from '../utils/escapeRegex.js';

/**
 * @desc    Get movies with optional search, genre, language, rating, status filters
 * @route   GET /api/movies
 * @access  Public
 */
export const getMovies = asyncHandler(async (req, res) => {
  const {
    search,
    genre,
    language,
    minRating,
    status,
    featured,
    trending,
    sort = 'latest',
  } = req.query;

  const filter = {};

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { title: regex },
      { director: regex },
      { genre: regex },
      { cast: regex },
    ];
  }

  if (genre && genre !== 'All') {
    filter.genre = { $in: [new RegExp(`^${escapeRegex(genre.trim())}$`, 'i')] };
  }

  if (language && language !== 'All') {
    filter.language = new RegExp(`^${escapeRegex(language.trim())}$`, 'i');
  }

  if (minRating && !Number.isNaN(Number(minRating))) {
    filter.rating = { $gte: Number(minRating) };
  }

  if (status && status !== 'all') {
    filter.status = status;
  }

  if (featured === 'true') {
    filter.isFeatured = true;
  }

  if (trending === 'true') {
    filter.isTrending = true;
  }

  let sortOption = { releaseDate: -1, createdAt: -1 };
  if (sort === 'rating') {
    sortOption = { rating: -1, releaseDate: -1 };
  } else if (sort === 'title') {
    sortOption = { title: 1 };
  }

  const movies = await Movie.find(filter).sort(sortOption);

  res.status(200).json({
    success: true,
    count: movies.length,
    movies,
  });
});

/**
 * @desc    Get single movie details by ID
 * @route   GET /api/movies/:id
 * @access  Public
 */
export const getMovieById = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);

  if (!movie) {
    res.status(404);
    throw new Error('Movie not found.');
  }

  res.status(200).json({
    success: true,
    movie,
  });
});

/**
 * @desc    Create a new movie
 * @route   POST /api/movies
 * @access  Private/Admin
 */
export const createMovie = asyncHandler(async (req, res) => {
  const payload = { ...req.body };

  if (typeof payload.genre === 'string') {
    payload.genre = payload.genre
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);
  }

  if (typeof payload.cast === 'string') {
    payload.cast = payload.cast
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
  }

  const movie = await Movie.create(payload);

  res.status(201).json({
    success: true,
    message: 'Movie added successfully.',
    movie,
  });
});

/**
 * @desc    Update an existing movie
 * @route   PUT /api/movies/:id
 * @access  Private/Admin
 */
export const updateMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);

  if (!movie) {
    res.status(404);
    throw new Error('Movie not found.');
  }

  const allowedFields = [
    'title',
    'description',
    'genre',
    'language',
    'duration',
    'cast',
    'director',
    'releaseDate',
    'posterUrl',
    'bannerUrl',
    'trailerUrl',
    'rating',
    'certificate',
    'status',
    'isFeatured',
    'isTrending',
  ];

  const payload = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      payload[field] = req.body[field];
    }
  });

  if (typeof payload.genre === 'string') {
    payload.genre = payload.genre
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);
  }

  if (typeof payload.cast === 'string') {
    payload.cast = payload.cast
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
  }

  const updated = await Movie.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: 'Movie updated successfully.',
    movie: updated,
  });
});

/**
 * @desc    Delete a movie (blocks if confirmed bookings exist)
 * @route   DELETE /api/movies/:id
 * @access  Private/Admin
 */
export const deleteMovie = asyncHandler(async (req, res) => {
  const movie = await Movie.findById(req.params.id);

  if (!movie) {
    res.status(404);
    throw new Error('Movie not found.');
  }

  const activeBookings = await Booking.countDocuments({
    movie: movie._id,
    bookingStatus: 'confirmed',
  });

  if (activeBookings > 0) {
    res.status(400);
    throw new Error(
      'Cannot delete a movie with confirmed bookings. Set its status to archived instead.'
    );
  }

  const shows = await Show.find({ movie: movie._id }).select('_id');
  const showIds = shows.map((s) => s._id);

  if (showIds.length > 0) {
    await Seat.deleteMany({ show: { $in: showIds } });
    await Booking.deleteMany({ show: { $in: showIds } });
    await Show.deleteMany({ movie: movie._id });
  }

  await Review.deleteMany({ movie: movie._id });
  await Favorite.deleteMany({ movie: movie._id });
  await movie.deleteOne();

  res.status(200).json({
    success: true,
    message: 'Movie deleted successfully.',
  });
});
