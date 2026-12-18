import mongoose from 'mongoose';

/**
 * Show Schema
 * Links a Movie to a Theater & specific Screen at a scheduled date and time,
 * with category-based ticket pricing (Regular, Premium, Recliner).
 */
const showSchema = new mongoose.Schema(
  {
    movie: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Movie',
      required: [true, 'Movie reference is required'],
    },
    theater: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theater',
      required: [true, 'Theater reference is required'],
    },
    screenName: {
      type: String,
      required: [true, 'Screen name is required'],
      trim: true,
    },
    showDate: {
      type: Date,
      required: [true, 'Show date is required'],
    },
    showTime: {
      type: String,
      required: [true, 'Show time is required'],
      trim: true,
    },
    language: {
      type: String,
      trim: true,
      default: 'English',
    },
    format: {
      type: String,
      enum: ['2D', '3D', 'IMAX 2D', 'IMAX 3D', '4DX'],
      default: '2D',
    },
    pricing: {
      regular: {
        type: Number,
        required: [true, 'Regular seat price is required'],
        min: [1, 'Price must be positive'],
      },
      premium: {
        type: Number,
        required: [true, 'Premium seat price is required'],
        min: [1, 'Price must be positive'],
      },
      recliner: {
        type: Number,
        required: [true, 'Recliner seat price is required'],
        min: [1, 'Price must be positive'],
      },
    },
    totalSeats: {
      type: Number,
      default: 96,
    },
    status: {
      type: String,
      enum: ['scheduled', 'cancelled', 'completed'],
      default: 'scheduled',
    },
  },
  {
    timestamps: true,
  }
);

showSchema.index({ movie: 1, showDate: 1 });
showSchema.index({ theater: 1, showDate: 1 });

const Show = mongoose.model('Show', showSchema);
export default Show;
