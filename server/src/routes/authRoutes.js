const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const {
  register,
  login,
  getMe,
  verifyEmail,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');

router.post(
  '/register',
  [
    body('name', 'Name is required').notEmpty().trim(),
    body('email', 'Please provide a valid email').isEmail().normalizeEmail(),
    body('password', 'Password must be at least 6 characters').isLength({
      min: 6,
    }),
  ],
  register
);

router.post('/login', login);

router.get('/me', auth, getMe);

router.get('/verify/:token', verifyEmail);

router.post(
  '/forgot-password',
  [body('email', 'Please provide a valid email').isEmail()],
  forgotPassword
);

router.put(
  '/reset-password/:token',
  [body('password', 'Password must be at least 6 characters').isLength({ min: 6 })],
  resetPassword
);

module.exports = router;
