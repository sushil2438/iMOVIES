import express from 'express';
import {
  getDashboardStats,
  getAllBookings,
  getAllUsers,
  toggleUserStatus,
  getUserBookings,
  getAllReviews,
  moderateReview,
} from '../controllers/adminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/bookings', getAllBookings);
router.get('/users', getAllUsers);
router.put('/users/:id/toggle-status', toggleUserStatus);
router.get('/users/:id/bookings', getUserBookings);
router.get('/reviews', getAllReviews);
router.put('/reviews/:id/moderate', moderateReview);

export default router;
