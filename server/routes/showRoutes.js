import express from 'express';
import { body } from 'express-validator';
import {
  getShows,
  getShowById,
  createShow,
  updateShow,
  deleteShow,
} from '../controllers/showController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/', getShows);
router.get('/:id', getShowById);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('movie').notEmpty().withMessage('Movie is required'),
    body('theater').notEmpty().withMessage('Theater is required'),
    body('screenName').trim().notEmpty().withMessage('Screen name is required'),
    body('showDate').notEmpty().withMessage('Show date is required'),
    body('showTime').trim().notEmpty().withMessage('Show time is required'),
    body('pricing.regular').isFloat({ min: 1 }).withMessage('Regular price is required'),
    body('pricing.premium').isFloat({ min: 1 }).withMessage('Premium price is required'),
    body('pricing.recliner').isFloat({ min: 1 }).withMessage('Recliner price is required'),
  ],
  validateRequest,
  createShow
);

router.put('/:id', protect, authorize('admin'), updateShow);
router.delete('/:id', protect, authorize('admin'), deleteShow);

export default router;
