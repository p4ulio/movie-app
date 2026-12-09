const { Movie } = require('../models/Movie');

function isAuthenticated(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  req.session.flash = { type: 'error', message: 'Please log in first.' };
  res.redirect('/login');
}

async function isMovieOwner(req, res, next) {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).send('Movie not found');
    }
    if (!req.session || movie.createdBy.toString() !== req.session.userId) {
      return res.status(403).send('Forbidden: you do not own this movie');
    }
    req.movie = movie;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = {
  isAuthenticated,
  isMovieOwner
};
