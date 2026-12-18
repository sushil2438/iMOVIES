import Review from '../models/Review.js';
import Movie from '../models/Movie.js';
import { asyncHandler } from '../middleware/errorMiddleware.js';

/**
 * Recalculates average user rating and approved review count for a movie.
 */
export const recalculateMovieRating = async (movieId) => {
  const stats = await Review.aggregate([
    { $match: { movie: movieId, isApproved: true } },
    {
      $group: {
        _id: '$movie',
        avgRating: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await Movie.findByIdAndUpdate(movieId, {
      averageUserRating: Number(stats[0].avgRating.toFixed(1)),
      reviewCount: stats[0].count,
    });
  } else {
    await Movie.findByIdAndUpdate(movieId, {
      averageUserRating: 0,
      reviewCount: 0,
    });
  }
};

/**
 * @desc    Create or update the authenticated user's review for a movie
 * @route   POST /api/reviews
 * @access  Private
 */
export const createReview = asyncHandler(async (req, res) => {
  const { movieId, rating, comment } = req.body;

  const movie = await Movie.findById(movieId);
  if (!movie) {
    res.status(404);
    throw new Error('Movie not found.');
  }

  const review = await Review.findOneAndUpdate(
    { user: req.user._id, movie: movie._id },
    {
      rating: Number(rating),
      comment: comment.trim(),
      isApproved: true,
    },
    {
      new: true,
      upsert: true,
      runValidators: true,
      setDefaultsOnInsert: true,
    }
  ).populate('user', 'fullName');

  await recalculateMovieRating(movie._id);

  res.status(201).json({
    success: true,
    message: 'Your review has been saved.',
    review,
  });
});

/**
 * @desc    Get approved reviews for a movie
 * @route   GET /api/reviews/:movieId
 * @access  Public
 */
export const getMovieReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({
    movie: req.params.movieId,
    isApproved: true,
  })
    .populate('user', 'fullName')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: reviews.length,
    reviews,
  });
});

/**
 * @desc    Delete a review (owner or admin)
 * @route   DELETE /api/reviews/:id
 * @access  Private
 */
export const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found.');
  }

  const isOwner = String(review.user) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    res.status(403);
    throw new Error('You are not authorized to delete this review.');
  }

  const movieId = review.movie;
  await review.deleteOne();
  await recalculateMovieRating(movieId);

  res.status(200).json({
    success: true,
    message: 'Review deleted successfully.',
  });
});
