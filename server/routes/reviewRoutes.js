import express from 'express';
import { body } from 'express-validator';
import {
  createReview,
  getMovieReviews,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/:movieId', getMovieReviews);

router.post(
  '/',
  protect,
  [
    body('movieId').notEmpty().withMessage('Movie ID is required'),
    body('rating').isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('comment').trim().isLength({ min: 5 }).withMessage('Comment must be at least 5 characters'),
  ],
  validateRequest,
  createReview
);

router.delete('/:id', protect, deleteReview);

export default router;
