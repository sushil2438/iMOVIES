import User from '../models/User.js';
import Favorite from '../models/Favorite.js';
import Movie from '../models/Movie.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

/**
 * @desc    Get logged-in user's profile
 * @route   GET /api/users/profile
 * @access  Private
 */
export const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});

/**
 * @desc    Update logged-in user's profile (name, phone, city)
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, city } = req.body;

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found.');
  }

  if (fullName) user.fullName = fullName.trim();
  if (phone) user.phone = phone.trim();
  if (city) user.city = city.trim();

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: user.toJSON(),
  });
});

/**
 * @desc    Change user password
 * @route   PUT /api/users/change-password
 * @access  Private
 */
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  if (!currentPassword || !newPassword) {
    res.status(400);
    throw new Error('Current password and new password are required.');
  }

  if (newPassword.length < 6) {
    res.status(400);
    throw new Error('New password must be at least 6 characters.');
  }

  if (confirmNewPassword !== undefined && newPassword !== confirmNewPassword) {
    res.status(400);
    throw new Error('New password and confirmation do not match.');
  }

  const user = await User.findById(req.user._id).select('+password');
  if (!user || !(await user.comparePassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

/**
 * @desc    Get user's favorite movies
 * @route   GET /api/users/favorites
 * @access  Private
 */
export const getFavorites = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id })
    .populate('movie')
    .sort({ createdAt: -1 });

  const movies = favorites.map((fav) => fav.movie).filter(Boolean);

  res.status(200).json({
    success: true,
    count: movies.length,
    favorites: movies,
  });
});

/**
 * @desc    Toggle a movie in user's favorites
 * @route   POST /api/users/favorites/:movieId
 * @access  Private
 */
export const toggleFavorite = asyncHandler(async (req, res) => {
  const { movieId } = req.params;

  const movie = await Movie.findById(movieId);
  if (!movie) {
    res.status(404);
    throw new Error('Movie not found.');
  }

  const existing = await Favorite.findOne({ user: req.user._id, movie: movieId });

  if (existing) {
    await existing.deleteOne();
    return res.status(200).json({
      success: true,
      isFavorite: false,
      message: 'Removed from favorites.',
    });
  }

  await Favorite.create({ user: req.user._id, movie: movieId });

  res.status(201).json({
    success: true,
    isFavorite: true,
    message: 'Added to favorites.',
  });
});
