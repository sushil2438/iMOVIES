import mongoose from 'mongoose';

/**
 * Screen Subdocument Schema
 * Defines each auditorium screen inside a Theater along with its seating layout dimensions.
 */
const screenSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Screen name is required'],
      trim: true,
    },
    rows: {
      type: Number,
      default: 8,
      min: [3, 'Screen must have at least 3 rows'],
      max: [16, 'Screen cannot exceed 16 rows'],
    },
    seatsPerRow: {
      type: Number,
      default: 12,
      min: [4, 'Row must have at least 4 seats'],
      max: [20, 'Row cannot exceed 20 seats'],
    },
    totalSeats: {
      type: Number,
      default: 96,
    },
    soundSystem: {
      type: String,
      default: 'Dolby Atmos',
      trim: true,
    },
    screenType: {
      type: String,
      default: '2D / 3D Laser',
      trim: true,
    },
  },
  { _id: true }
);

screenSchema.pre('validate', function (next) {
  this.totalSeats = (this.rows || 8) * (this.seatsPerRow || 12);
  next();
});

/**
 * Theater Schema
 * Represents a cinema venue with city/location details and multiple screens.
 */
const theaterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Theater name is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    facilities: {
      type: [String],
      default: ['M-Ticket', 'Food & Beverage', 'Parking'],
    },
    screens: {
      type: [screenSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'A theater must have at least one screen',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

theaterSchema.index({ city: 1, isActive: 1 });

const Theater = mongoose.model('Theater', theaterSchema);
export default Theater;
