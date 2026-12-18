import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import env from '../config/env.js';
import { COOKIE_NAME } from '../utils/generateToken.js';

/**
 * Extracts JWT from HTTP-only cookie first, then Authorization Bearer header.
 */
const extractToken = (req) => {
  if (req.cookies && req.cookies[COOKIE_NAME]) {
    return req.cookies[COOKIE_NAME];
  }
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};

/**
 * Protects private routes by verifying JWT and loading the authenticated user.
 */
export const protect = async (req, res, next) => {
  try {
    const token = extractToken(req);

    if (!token) {
      res.status(401);
      throw new Error('Authentication required. Please log in to continue.');
    }

    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      res.status(401);
      throw new Error('User account no longer exists.');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('Your account has been deactivated. Contact support.');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      res.status(401);
      next(new Error('Session expired or invalid token. Please log in again.'));
      return;
    }
    next(error);
  }
};

/**
 * Role-based authorization middleware.
 */
export const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    res.status(403);
    return next(new Error('Access denied. Insufficient permissions.'));
  }
  next();
};
