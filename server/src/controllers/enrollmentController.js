const razorpay = require('../config/razorpay');
const crypto = require('crypto');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Progress = require('../models/Progress');
const { sendEnrollmentConfirmation } = require('../utils/email');

// @desc    Create Razorpay order
// @route   POST /api/enroll/create-order
exports.createOrder = async (req, res) => {
  try {
    const { courseId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    // Check if already enrolled
    const existing = await Enrollment.findOne({
      user: req.user._id,
      course: courseId,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'You are already enrolled in this course',
      });
    }

    const amount = Math.round(course.price * 100);
    const key = process.env.RAZORPAY_KEY_ID;

    // Mock flow if dummy key is used
    if (key === 'rzp_test_xxxxxxxxxxxx') {
      return res.status(200).json({
        success: true,
        order: {
          id: `mock_order_${Date.now()}`,
          amount,
          currency: 'INR',
        },
        course: {
          id: course._id,
          title: course.title,
          price: course.price,
        },
        key,
      });
    }

    // Create Razorpay order (amount in paise)
    const options = {
      amount,
      currency: 'INR',
      receipt: `receipt_${courseId}_${Date.now()}`,
      notes: {
        courseId: courseId,
        userId: req.user._id.toString(),
        courseName: course.title,
      },
    };

    const order = await razorpay.orders.create(options);

    res.status(200).json({
      success: true,
      order,
      course: {
        id: course._id,
        title: course.title,
        price: course.price,
      },
      key,
    });
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating payment order',
    });
  }
};

// @desc    Verify payment and create enrollment
// @route   POST /api/enroll/verify-payment
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      courseId,
    } = req.body;

    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // Verify signature only if it's not a mocked payment
    if (keySecret !== 'your_razorpay_test_secret') {
      const body = razorpay_order_id + '|' + razorpay_payment_id;
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(body.toString())
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        return res.status(400).json({
          success: false,
          message: 'Payment verification failed',
        });
      }
    }

    // Get course for enrollment details
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    // Create enrollment
    const enrollment = await Enrollment.create({
      user: req.user._id,
      course: courseId,
      paymentId: razorpay_payment_id,
      orderId: razorpay_order_id,
      signature: razorpay_signature,
      amount: course.price * 100,
      status: 'active',
    });

    // Increment enrollment count on course
    course.enrollmentCount += 1;
    await course.save({ validateBeforeSave: false });

    // Create initial progress record
    await Progress.create({
      user: req.user._id,
      course: courseId,
      completedLessons: [],
      progressPercent: 0,
    });

    // Send enrollment confirmation email (non-blocking)
    try {
      await sendEnrollmentConfirmation(req.user, course, course.price * 100);
    } catch (emailError) {
      console.error('Enrollment email failed:', emailError.message);
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified and enrollment successful',
      enrollment,
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
    });
  }
};

// @desc    Get user's enrollments
// @route   GET /api/enroll/my-enrollments
exports.getMyEnrollments = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user._id })
      .populate('course', 'title description thumbnail category level totalLessons instructor')
      .sort({ createdAt: -1 });

    // Get progress for each enrolled course
    const enrollmentsWithProgress = await Promise.all(
      enrollments.map(async (enrollment) => {
        const progress = await Progress.findOne({
          user: req.user._id,
          course: enrollment.course._id,
        });

        return {
          ...enrollment.toObject(),
          progress: progress
            ? {
                completedLessons: progress.completedLessons.length,
                progressPercent: progress.progressPercent,
                lastAccessedAt: progress.lastAccessedAt,
              }
            : { completedLessons: 0, progressPercent: 0 },
        };
      })
    );

    res.status(200).json({
      success: true,
      data: enrollmentsWithProgress,
    });
  } catch (error) {
    console.error('Get enrollments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching enrollments',
    });
  }
};

// @desc    Check if user is enrolled in a course
// @route   GET /api/enroll/check/:courseId
exports.checkEnrollment = async (req, res) => {
  try {
    const enrollment = await Enrollment.findOne({
      user: req.user._id,
      course: req.params.courseId,
    });

    res.status(200).json({
      success: true,
      isEnrolled: !!enrollment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};
