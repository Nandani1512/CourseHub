const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const {
  getDashboardStats,
  getAllUsers,
  getAllEnrollments,
} = require('../controllers/adminController');

router.get('/stats', auth, adminAuth, getDashboardStats);
router.get('/users', auth, adminAuth, getAllUsers);
router.get('/enrollments', auth, adminAuth, getAllEnrollments);

module.exports = router;
