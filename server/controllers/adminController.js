import User from '../models/User.js';
import Movie from '../models/Movie.js';
import Theater from '../models/Theater.js';
import Show from '../models/Show.js';
import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';
import { recalculateMovieRating } from './reviewController.js';

/**
 * @desc    Get admin dashboard overview statistics and recent bookings
 * @route   GET /api/admin/dashboard
 * @access  Private/Admin
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalMovies,
    totalTheaters,
    totalShows,
    totalBookings,
    confirmedBookings,
    revenueAgg,
    recentBookings,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Movie.countDocuments(),
    Theater.countDocuments(),
    Show.countDocuments(),
    Booking.countDocuments(),
    Booking.countDocuments({ bookingStatus: 'confirmed' }),
    Booking.aggregate([
      { $match: { paymentStatus: 'paid', bookingStatus: 'confirmed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
    ]),
    Booking.find()
      .populate('user', 'fullName email')
      .populate('movie', 'title')
      .populate('theater', 'name city')
      .populate('show', 'showDate showTime')
      .sort({ createdAt: -1 })
      .limit(8),
  ]);

  const totalRevenue = revenueAgg.length > 0 ? revenueAgg[0].totalRevenue : 0;

  res.status(200).json({
    success: true,
    stats: {
      totalUsers,
      totalMovies,
      totalTheaters,
      totalShows,
      totalBookings,
      confirmedBookings,
      totalRevenue,
    },
    recentBookings,
  });
});

/**
 * @desc    Get all bookings for admin management
 * @route   GET /api/admin/bookings
 * @access  Private/Admin
 */
export const getAllBookings = asyncHandler(async (req, res) => {
  const { status, search } = req.query;
  const filter = {};

  if (status && status !== 'all') {
    filter.bookingStatus = status;
  }

  let bookings = await Booking.find(filter)
    .populate('user', 'fullName email phone')
    .populate('movie', 'title posterUrl')
    .populate('theater', 'name city')
    .populate('show', 'showDate showTime screenName')
    .populate('payment', 'provider orderId paymentId status')
    .sort({ createdAt: -1 });

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    bookings = bookings.filter(
      (b) =>
        b.bookingId.toLowerCase().includes(q) ||
        b.user?.fullName?.toLowerCase().includes(q) ||
        b.user?.email?.toLowerCase().includes(q) ||
        b.movie?.title?.toLowerCase().includes(q)
    );
  }

  res.status(200).json({
    success: true,
    count: bookings.length,
    bookings,
  });
});

/**
 * @desc    Get all registered users with booking counts
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).select('-password');

  const bookingCounts = await Booking.aggregate([
    {
      $group: {
        _id: '$user',
        bookingCount: { $sum: 1 },
        totalSpent: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$paymentStatus', 'paid'] },
                  { $eq: ['$bookingStatus', 'confirmed'] },
                ],
              },
              '$totalAmount',
              0,
            ],
          },
        },
      },
    },
  ]);

  const countMap = new Map(bookingCounts.map((item) => [String(item._id), item]));

  const enrichedUsers = users.map((u) => {
    const stats = countMap.get(String(u._id));
    return {
      ...u.toObject(),
      bookingCount: stats ? stats.bookingCount : 0,
      totalSpent: stats ? stats.totalSpent : 0,
    };
  });

  res.status(200).json({
    success: true,
    count: enrichedUsers.length,
    users: enrichedUsers,
  });
});

/**
 * @desc    Toggle a user's active status (cannot deactivate self)
 * @route   PUT /api/admin/users/:id/toggle-status
 * @access  Private/Admin
 */
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found.');
  }

  if (String(user._id) === String(req.user._id)) {
    res.status(400);
    throw new Error('You cannot deactivate your own admin account.');
  }

  user.isActive = !user.isActive;
  await user.save();

  res.status(200).json({
    success: true,
    message: `User account ${user.isActive ? 'activated' : 'deactivated'}.`,
    user: user.toJSON(),
  });
});

/**
 * @desc    View a specific user's booking history
 * @route   GET /api/admin/users/:id/bookings
 * @access  Private/Admin
 */
export const getUserBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.params.id })
    .populate('movie', 'title')
    .populate('theater', 'name city')
    .populate('show', 'showDate showTime')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: bookings.length,
    bookings,
  });
});

/**
 * @desc    Get all customer reviews for moderation
 * @route   GET /api/admin/reviews
 * @access  Private/Admin
 */
export const getAllReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find()
    .populate('user', 'fullName email')
    .populate('movie', 'title')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: reviews.length,
    reviews,
  });
});

/**
 * @desc    Approve or hide a customer review
 * @route   PUT /api/admin/reviews/:id/moderate
 * @access  Private/Admin
 */
export const moderateReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found.');
  }

  review.isApproved = !review.isApproved;
  await review.save();
  await recalculateMovieRating(review.movie);

  res.status(200).json({
    success: true,
    message: `Review ${review.isApproved ? 'approved' : 'hidden from public view'}.`,
    review,
  });
});
