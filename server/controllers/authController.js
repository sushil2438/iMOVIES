import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';
import { attachAuthCookie, clearAuthCookie } from '../utils/generateToken.js';

/**
 * @desc    Register a new user account
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, confirmPassword, city } = req.body;

  if (password !== confirmPassword) {
    res.status(400);
    throw new Error('Password and Confirm Password do not match.');
  }

  const normalizedEmail = email.toLowerCase().trim();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    res.status(409);
    throw new Error('An account with this email already exists.');
  }

  const user = await User.create({
    fullName: fullName.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    password,
    city: city ? city.trim() : 'Mumbai',
    role: 'user',
  });

  attachAuthCookie(res, user._id, user.role);

  res.status(201).json({
    success: true,
    message: 'Registration successful. Welcome to iMovies!',
    user,
  });
});

/**
 * @desc    Authenticate user and set HTTP-only JWT cookie
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password.');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Your account has been deactivated. Please contact support.');
  }

  attachAuthCookie(res, user._id, user.role);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    user: user.toJSON(),
  });
});

/**
 * @desc    Log out user and clear authentication cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logoutUser = asyncHandler(async (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

/**
 * @desc    Get current logged-in user session
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
});
