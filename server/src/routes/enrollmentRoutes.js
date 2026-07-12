const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const auth = require('../middleware/auth');
const {
  createOrder,
  verifyPayment,
  getMyEnrollments,
  checkEnrollment,
} = require('../controllers/enrollmentController');

router.post(
  '/create-order',
  auth,
  [body('courseId').notEmpty().withMessage('Course ID is required')],
  validate,
  createOrder
);

router.post(
  '/verify-payment',
  auth,
  [
    body('razorpay_order_id').notEmpty().withMessage('Order ID is required'),
    body('razorpay_payment_id').notEmpty().withMessage('Payment ID is required'),
    body('razorpay_signature').notEmpty().withMessage('Signature is required'),
    body('courseId').notEmpty().withMessage('Course ID is required'),
  ],
  validate,
  verifyPayment
);

router.get('/my-enrollments', auth, getMyEnrollments);
router.get(
  '/check/:courseId',
  auth,
  [param('courseId').notEmpty().withMessage('Course ID is required')],
  validate,
  checkEnrollment
);

module.exports = router;
