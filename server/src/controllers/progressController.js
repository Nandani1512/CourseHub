const Progress = require('../models/Progress');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Get progress for a course
// @route   GET /api/progress/:courseId
exports.getProgress = async (req, res) => {
  try {
    // Verify enrollment
    const enrollment = await Enrollment.findOne({
      user: req.user._id,
      course: req.params.courseId,
    });

    if (!enrollment) {
      return res.status(403).json({
        success: false,
        message: 'You are not enrolled in this course',
      });
    }

    let progress = await Progress.findOne({
      user: req.user._id,
      course: req.params.courseId,
    });

    if (!progress) {
      progress = await Progress.create({
        user: req.user._id,
        course: req.params.courseId,
        completedLessons: [],
        progressPercent: 0,
      });
    }

    // Update last accessed
    progress.lastAccessedAt = Date.now();
    await progress.save();

    res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Mark lesson as complete
// @route   POST /api/progress/complete
exports.markLessonComplete = async (req, res) => {
  try {
    const { courseId, lessonId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    let progress = await Progress.findOne({
      user: req.user._id,
      course: courseId,
    });

    if (!progress) {
      progress = await Progress.create({
        user: req.user._id,
        course: courseId,
        completedLessons: [],
        progressPercent: 0,
      });
    }

    // Check if lesson is already completed
    const alreadyCompleted = progress.completedLessons.some(
      (l) => l.lessonId.toString() === lessonId
    );

    if (!alreadyCompleted) {
      progress.completedLessons.push({
        lessonId,
        completedAt: Date.now(),
      });
    }

    // Calculate progress percentage
    const totalLessons = course.totalLessons || 1;
    progress.progressPercent = Math.round(
      (progress.completedLessons.length / totalLessons) * 100
    );
    progress.lastAccessedAt = Date.now();

    await progress.save();

    res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    console.error('Mark complete error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Mark lesson as incomplete
// @route   POST /api/progress/incomplete
exports.markLessonIncomplete = async (req, res) => {
  try {
    const { courseId, lessonId } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const progress = await Progress.findOne({
      user: req.user._id,
      course: courseId,
    });

    if (!progress) {
      return res.status(404).json({
        success: false,
        message: 'No progress record found',
      });
    }

    // Remove lesson from completed
    progress.completedLessons = progress.completedLessons.filter(
      (l) => l.lessonId.toString() !== lessonId
    );

    // Recalculate
    const totalLessons = course.totalLessons || 1;
    progress.progressPercent = Math.round(
      (progress.completedLessons.length / totalLessons) * 100
    );
    progress.lastAccessedAt = Date.now();

    await progress.save();

    res.status(200).json({
      success: true,
      data: progress,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};
