const mongoose = require('mongoose');

const GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Thriller'
];

const movieSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 200
    },
    description: {
      type: String,
      required: true,
      trim: true,
      minlength: 10
    },
    year: {
      type: Number,
      required: true,
      min: 1888,
      max: new Date().getFullYear()
    },
    genres: {
      type: [String],
      required: true,
      validate: {
        validator: (val) => Array.isArray(val) && val.length > 0,
        message: 'At least one genre is required'
      }
    },
    rating: {
      type: Number,
      min: 0,
      max: 10
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  { timestamps: true }
);

module.exports = {
  Movie: mongoose.model('Movie', movieSchema),
  GENRES
};
