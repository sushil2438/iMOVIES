import mongoose from 'mongoose';

/**
 * Seat Schema
 * Each Show owns its own Seat documents so availability, temporary locks,
 * and bookings are tracked atomically per show.
 */
const seatSchema = new mongoose.Schema(
  {
    show: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Show',
      required: true,
    },
    seatNumber: {
      type: String,
      required: true,
      trim: true,
    },
    row: {
      type: String,
      required: true,
      trim: true,
    },
    column: {
      type: Number,
      required: true,
    },
    category: {
      type: String,
      enum: ['Regular', 'Premium', 'Recliner'],
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: ['available', 'locked', 'booked'],
      default: 'available',
    },
    lockedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    lockExpiresAt: {
      type: Date,
      default: null,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

seatSchema.index({ show: 1, seatNumber: 1 }, { unique: true });
seatSchema.index({ show: 1, status: 1, lockExpiresAt: 1 });

const Seat = mongoose.model('Seat', seatSchema);
export default Seat;
