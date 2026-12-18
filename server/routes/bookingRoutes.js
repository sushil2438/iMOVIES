import express from 'express';
import { body } from 'express-validator';
import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.post(
  '/',
  [
    body('showId').notEmpty().withMessage('Show ID is required'),
    body('seatIds').isArray({ min: 1, max: 10 }).withMessage('Select between 1 and 10 seats'),
  ],
  validateRequest,
  createBooking
);

router.get('/my-bookings', getMyBookings);
router.get('/:id', getBookingById);
router.put('/:id/cancel', cancelBooking);

export default router;
