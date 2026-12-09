const express = require('express');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { isAuthenticated } = require('../middleware/auth');
const { validateRegister, validateLogin } = require('../middleware/validation');

const router = express.Router();

router.get('/register', (req, res) => {
  res.render('auth/register', { title: 'Register', errors: [], formData: {} });
});

router.post('/register', validateRegister, async (req, res, next) => {
  const result = validationResult(req);
  const formData = {
    username: req.body.username || '',
    email: req.body.email || ''
  };

  if (!result.isEmpty()) {
    return res.status(400).render('auth/register', {
      title: 'Register',
      errors: result.array(),
      formData
    });
  }

  try {
    const existing = await User.findOne({
      $or: [{ email: formData.email.toLowerCase() }, { username: formData.username.trim() }]
    });

    if (existing) {
      return res.status(400).render('auth/register', {
        title: 'Register',
        errors: [{ msg: 'Username or email already exists' }],
        formData
      });
    }

    const user = await User.create({
      username: formData.username.trim(),
      email: formData.email.toLowerCase(),
      password: req.body.password
    });

    req.session.userId = user._id.toString();
    req.session.username = user.username;
    req.session.flash = { type: 'success', message: 'Registration successful.' };
    res.redirect('/movies');
  } catch (err) {
    next(err);
  }
});

router.get('/login', (req, res) => {
  res.render('auth/login', { title: 'Login', errors: [], formData: {} });
});

router.post('/login', validateLogin, async (req, res, next) => {
  const result = validationResult(req);
  const formData = { email: req.body.email || '' };

  if (!result.isEmpty()) {
    return res.status(400).render('auth/login', {
      title: 'Login',
      errors: result.array(),
      formData
    });
  }

  try {
    const user = await User.findOne({ email: formData.email.toLowerCase() });
    const match = user ? await user.comparePassword(req.body.password) : false;

    if (!user || !match) {
      return res.status(401).render('auth/login', {
        title: 'Login',
        errors: [{ msg: 'Invalid email or password' }],
        formData
      });
    }

    req.session.userId = user._id.toString();
    req.session.username = user.username;
    req.session.flash = { type: 'success', message: 'Logged in.' };
    res.redirect('/movies');
  } catch (err) {
    next(err);
  }
});

router.get('/logout', isAuthenticated, (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
});

module.exports = router;
