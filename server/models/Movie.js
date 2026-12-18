import mongoose from 'mongoose';

/**
 * Movie Schema
 * Stores core catalog information, status flags, and aggregated review ratings.
 */
const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Movie title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Movie description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    genre: {
      type: [String],
      required: [true, 'At least one genre is required'],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one genre is required',
      },
    },
    language: {
      type: String,
      required: [true, 'Language is required'],
      trim: true,
    },
    duration: {
      type: Number,
      required: [true, 'Duration (in minutes) is required'],
      min: [15, 'Duration must be at least 15 minutes'],
      max: [600, 'Duration cannot exceed 600 minutes'],
    },
    cast: {
      type: [String],
      default: [],
    },
    director: {
      type: String,
      required: [true, 'Director name is required'],
      trim: true,
    },
    releaseDate: {
      type: Date,
      required: [true, 'Release date is required'],
    },
    posterUrl: {
      type: String,
      required: [true, 'Poster URL is required'],
      trim: true,
    },
    bannerUrl: {
      type: String,
      trim: true,
      default: '',
    },
    trailerUrl: {
      type: String,
      trim: true,
      default: '',
    },
    rating: {
      type: Number,
      default: 8.0,
      min: [0, 'Rating cannot be below 0'],
      max: [10, 'Rating cannot exceed 10'],
    },
    certificate: {
      type: String,
      enum: ['U', 'UA', 'A', 'S', 'PG-13', 'R'],
      default: 'UA',
    },
    status: {
      type: String,
      enum: ['now_showing', 'upcoming', 'archived'],
      default: 'now_showing',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isTrending: {
      type: Boolean,
      default: false,
    },
    averageUserRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Use safe language_override so movie.language ('Hindi', 'Japanese', etc.) does not break MongoDB text index
movieSchema.index(
  { title: 'text', description: 'text', director: 'text' },
  { default_language: 'none', language_override: 'textLanguage' }
);
movieSchema.index({ status: 1, language: 1, rating: -1 });
movieSchema.index({ genre: 1 });

const Movie = mongoose.model('Movie', movieSchema);
export default Movie;
