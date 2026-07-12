const express = require('express');
const router = express.Router();
const { body, param } = require('express-validator');
const { validate } = require('../middleware/validate');
const auth = require('../middleware/auth');
const {
  getProgress,
  markLessonComplete,
  markLessonIncomplete,
} = require('../controllers/progressController');

router.get(
  '/:courseId',
  auth,
  [param('courseId').notEmpty().withMessage('Course ID is required')],
  validate,
  getProgress
);

const progressValidation = [
  body('courseId').notEmpty().withMessage('Course ID is required'),
  body('lessonId').notEmpty().withMessage('Lesson ID is required'),
];

router.post('/complete', auth, progressValidation, validate, markLessonComplete);
router.post('/incomplete', auth, progressValidation, validate, markLessonIncomplete);

module.exports = router;
