import http from 'http';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import { Server as SocketIOServer } from 'socket.io';

import env, { hasRazorpayCredentials, isOriginAllowed } from './config/env.js';
import connectDB from './config/db.js';
import { apiLimiter } from './middleware/rateLimitMiddleware.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import movieRoutes from './routes/movieRoutes.js';
import theaterRoutes from './routes/theaterRoutes.js';
import showRoutes from './routes/showRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import userRoutes from './routes/userRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

import Seat from './models/Seat.js';
import Booking from './models/Booking.js';

await connectDB();

const app = express();
app.set('trust proxy', 1);
const httpServer = http.createServer(app);

const corsOriginCheck = (origin, callback) => {
  if (isOriginAllowed(origin)) {
    return callback(null, true);
  }
  return callback(null, false);
};

// Initialize Socket.io for live seat availability updates
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: corsOriginCheck,
    credentials: true,
  },
});

app.set('io', io);

io.on('connection', (socket) => {
  socket.on('joinShow', (showId) => {
    if (showId) {
      socket.join(`show:${showId}`);
    }
  });

  socket.on('leaveShow', (showId) => {
    if (showId) {
      socket.leave(`show:${showId}`);
    }
  });
});

// Core security & parsing middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

app.use(
  cors({
    origin: corsOriginCheck,
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}

app.use('/api', apiLimiter);

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(200).json({
    success: true,
    service: 'iMovies API',
    status: dbConnected ? 'healthy' : 'degraded',
    database: dbConnected ? 'connected' : 'disconnected',
    paymentMode: hasRazorpayCredentials() ? 'razorpay' : 'simulated',
    timestamp: new Date().toISOString(),
  });
});

// Mount REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);
app.use('/api/theaters', theaterRoutes);
app.use('/api/shows', showRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

// Background job: release expired seat locks every 60 seconds
setInterval(async () => {
  try {
    const now = new Date();
    const expiredSeats = await Seat.find({
      status: 'locked',
      lockExpiresAt: { $lt: now },
    }).select('show');

    if (expiredSeats.length === 0) return;

    const affectedShowIds = [...new Set(expiredSeats.map((s) => String(s.show)))];

    await Seat.updateMany(
      { status: 'locked', lockExpiresAt: { $lt: now } },
      { $set: { status: 'available', lockedBy: null, lockExpiresAt: null } }
    );

    await Booking.updateMany(
      { bookingStatus: 'pending', lockExpiresAt: { $lt: now } },
      { $set: { bookingStatus: 'expired', paymentStatus: 'failed' } }
    );

    affectedShowIds.forEach((showId) => {
      io.to(`show:${showId}`).emit('seatsUpdated', { showId });
    });
  } catch (err) {
    console.error('Seat lock cleanup error:', err.message);
  }
}, 60 * 1000);

httpServer.listen(env.port, () => {
  console.log(`iMovies server running in ${env.nodeEnv} mode on http://localhost:${env.port}`);
});
