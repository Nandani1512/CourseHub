const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  getAllCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
  addModule,
  updateModule,
  deleteModule,
  addLesson,
  updateLesson,
  deleteLesson,
  getAdminCourses,
} = require('../controllers/courseController');

// Validation rules
const courseValidation = [
  body('title').notEmpty().withMessage('Course title is required').trim(),
  body('description').notEmpty().withMessage('Course description is required'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category').notEmpty().withMessage('Category is required'),
  body('instructor').notEmpty().withMessage('Instructor name is required'),
];

const moduleValidation = [
  body('title').notEmpty().withMessage('Module title is required').trim(),
];

const lessonValidation = [
  body('title').notEmpty().withMessage('Lesson title is required').trim(),
];

// Public routes
router.get('/', getAllCourses);
router.get('/:id', getCourse);

// Admin routes
router.get('/admin/all', auth, adminAuth, getAdminCourses);
router.post('/', auth, adminAuth, courseValidation, validate, createCourse);
router.put('/:id', auth, adminAuth, updateCourse);
router.delete('/:id', auth, adminAuth, deleteCourse);

// Module routes (admin)
router.post('/:id/modules', auth, adminAuth, moduleValidation, validate, addModule);
router.put('/:id/modules/:moduleId', auth, adminAuth, updateModule);
router.delete('/:id/modules/:moduleId', auth, adminAuth, deleteModule);

// Lesson routes (admin)
router.post('/:id/modules/:moduleId/lessons', auth, adminAuth, lessonValidation, validate, addLesson);
router.put('/:id/modules/:moduleId/lessons/:lessonId', auth, adminAuth, updateLesson);
router.delete('/:id/modules/:moduleId/lessons/:lessonId', auth, adminAuth, deleteLesson);

module.exports = router;
