import express from 'express';
import { body } from 'express-validator';
import { createPaymentOrder, verifyPayment } from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateRequest } from '../middleware/validateMiddleware.js';

const router = express.Router();

router.use(protect);

router.post(
  '/create-order',
  [body('bookingId').notEmpty().withMessage('Booking ID is required')],
  validateRequest,
  createPaymentOrder
);

router.post(
  '/verify',
  [
    body('bookingId').notEmpty().withMessage('Booking ID is required'),
    body('orderId').notEmpty().withMessage('Order ID is required'),
  ],
  validateRequest,
  verifyPayment
);

export default router;
