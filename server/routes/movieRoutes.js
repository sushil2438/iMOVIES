import express from 'express';
import { body } from 'express-validator';
import {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
} from '../controllers/movieController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/', getMovies);
router.get('/:id', getMovieById);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('description').trim().notEmpty().withMessage('Description is required'),
    body('language').trim().notEmpty().withMessage('Language is required'),
    body('duration').isNumeric().withMessage('Duration in minutes is required'),
    body('director').trim().notEmpty().withMessage('Director is required'),
    body('releaseDate').notEmpty().withMessage('Release date is required'),
    body('posterUrl').trim().notEmpty().withMessage('Poster URL is required'),
  ],
  validateRequest,
  createMovie
);

router.put('/:id', protect, authorize('admin'), updateMovie);
router.delete('/:id', protect, authorize('admin'), deleteMovie);

export default router;
