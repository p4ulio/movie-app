const express = require('express');
const { validationResult } = require('express-validator');
const { Movie, GENRES } = require('../models/Movie');
const { isAuthenticated, isMovieOwner } = require('../middleware/auth');
const { validateMovie } = require('../middleware/validation');

const router = express.Router();

function normalizeGenres(genresInput) {
  if (!genresInput) return [];
  return Array.isArray(genresInput) ? genresInput : [genresInput];
}

router.get('/', async (req, res, next) => {
  try {
    const movies = await Movie.find().populate('createdBy', 'username').sort({ createdAt: -1 });
    res.render('index', { title: 'Movies', movies });
  } catch (err) {
    next(err);
  }
});

router.get('/add', isAuthenticated, (req, res) => {
  res.render('movies/add', {
    title: 'Add Movie',
    genres: GENRES,
    errors: [],
    formData: { genres: [] }
  });
});

router.post('/add', isAuthenticated, validateMovie, async (req, res, next) => {
  const result = validationResult(req);
  const genres = normalizeGenres(req.body.genres);
  const formData = {
    name: req.body.name || '',
    description: req.body.description || '',
    year: req.body.year || '',
    genres,
    rating: req.body.rating || ''
  };

  if (!result.isEmpty()) {
    return res.status(400).render('movies/add', {
      title: 'Add Movie',
      genres: GENRES,
      errors: result.array(),
      formData
    });
  }

  try {
    const movieData = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      year: Number(formData.year),
      genres,
      createdBy: req.session.userId
    };

    if (formData.rating !== '') {
      movieData.rating = Number(formData.rating);
    }

    await Movie.create(movieData);
    req.session.flash = { type: 'success', message: 'Movie added.' };
    res.redirect('/movies');
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id).populate('createdBy', 'username');
    if (!movie) {
      return res.status(404).send('Movie not found');
    }
    const isOwner = Boolean(
      req.session &&
        req.session.userId &&
        movie.createdBy &&
        movie.createdBy._id.toString() === req.session.userId
    );
    res.render('movies/details', { title: movie.name, movie, isOwner });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).send('Invalid movie ID');
    }
    next(err);
  }
});

router.get('/:id/edit', isAuthenticated, isMovieOwner, (req, res) => {
  const movie = req.movie;
  res.render('movies/edit', {
    title: 'Edit Movie',
    genres: GENRES,
    errors: [],
    movieId: movie._id.toString(),
    formData: {
      name: movie.name,
      description: movie.description,
      year: movie.year,
      genres: movie.genres,
      rating: movie.rating ?? ''
    }
  });
});

router.post('/:id/edit', isAuthenticated, isMovieOwner, validateMovie, async (req, res, next) => {
  const result = validationResult(req);
  const genres = normalizeGenres(req.body.genres);
  const formData = {
    name: req.body.name || '',
    description: req.body.description || '',
    year: req.body.year || '',
    genres,
    rating: req.body.rating || ''
  };

  if (!result.isEmpty()) {
    return res.status(400).render('movies/edit', {
      title: 'Edit Movie',
      genres: GENRES,
      errors: result.array(),
      movieId: req.movie._id.toString(),
      formData
    });
  }

  try {
    req.movie.name = formData.name.trim();
    req.movie.description = formData.description.trim();
    req.movie.year = Number(formData.year);
    req.movie.genres = genres;
    req.movie.rating = formData.rating !== '' ? Number(formData.rating) : undefined;
    await req.movie.save();

    req.session.flash = { type: 'success', message: 'Movie updated.' };
    res.redirect(`/movies/${req.movie._id}`);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id/delete', isAuthenticated, isMovieOwner, async (req, res, next) => {
  try {
    await Movie.findByIdAndDelete(req.movie._id);
    req.session.flash = { type: 'success', message: 'Movie deleted.' };
    res.status(200).json({ ok: true, redirectTo: '/movies' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
