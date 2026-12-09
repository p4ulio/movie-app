const { body } = require('express-validator');

const currentYear = new Date().getFullYear();

const validateMovie = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Movie name is required')
    .isLength({ min: 1, max: 200 })
    .withMessage('Movie name must be 1 to 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters'),
  body('year')
    .notEmpty()
    .withMessage('Year is required')
    .isInt({ min: 1888, max: currentYear })
    .withMessage(`Year must be between 1888 and ${currentYear}`),
  body('genres')
    .custom((value) => {
      const list = Array.isArray(value) ? value : value ? [value] : [];
      return list.length > 0;
    })
    .withMessage('Select at least one genre'),
  body('rating')
    .optional({ checkFalsy: true })
    .isFloat({ min: 0, max: 10 })
    .withMessage('Rating must be between 0 and 10')
];

const validateRegister = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be 3 to 30 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
];

const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Enter a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

module.exports = {
  validateMovie,
  validateRegister,
  validateLogin
};
