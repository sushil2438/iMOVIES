import express from 'express';
import { body } from 'express-validator';
import {
  getTheaters,
  getTheaterById,
  createTheater,
  updateTheater,
  deleteTheater,
} from '../controllers/theaterController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.get('/', getTheaters);
router.get('/:id', getTheaterById);

router.post(
  '/',
  protect,
  authorize('admin'),
  [
    body('name').trim().notEmpty().withMessage('Theater name is required'),
    body('city').trim().notEmpty().withMessage('City is required'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('screens').isArray({ min: 1 }).withMessage('At least one screen is required'),
  ],
  validateRequest,
  createTheater
);

router.put('/:id', protect, authorize('admin'), updateTheater);
router.delete('/:id', protect, authorize('admin'), deleteTheater);

export default router;
