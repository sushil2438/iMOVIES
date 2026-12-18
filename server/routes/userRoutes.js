import express from 'express';
import {
  getProfile,
  updateProfile,
  changePassword,
  getFavorites,
  toggleFavorite,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.get('/favorites', getFavorites);
router.post('/favorites/:movieId', toggleFavorite);

export default router;
