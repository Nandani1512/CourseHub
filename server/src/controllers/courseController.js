const Course = require('../models/Course');

// @desc    Get all courses (public)
// @route   GET /api/courses
exports.getAllCourses = async (req, res) => {
  try {
    const {
      search,
      category,
      level,
      minPrice,
      maxPrice,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    const query = { isPublished: true };

    // Search by text
    if (search) {
      query.$text = { $search: search };
    }

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by level
    if (level) {
      query.level = level;
    }

    // Filter by price range
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }

    // Sort options
    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'popular') sortOption = { enrollmentCount: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);

    const courses = await Course.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit))
      .select('-modules.lessons.videoUrl');

    const total = await Course.countDocuments(query);

    res.status(200).json({
      success: true,
      data: courses,
      pagination: {
        current: Number(page),
        pages: Math.ceil(total / Number(limit)),
        total,
      },
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching courses',
    });
  }
};

// @desc    Get single course (public)
// @route   GET /api/courses/:id
exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Create course (admin)
// @route   POST /api/courses
exports.createCourse = async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({
      success: true,
      data: course,
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error creating course',
    });
  }
};

// @desc    Update course (admin)
// @route   PUT /api/courses/:id
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server error updating course',
    });
  }
};

// @desc    Delete course (admin)
// @route   DELETE /api/courses/:id
exports.deleteCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting course',
    });
  }
};

// @desc    Add module to course (admin)
// @route   POST /api/courses/:id/modules
exports.addModule = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const newModule = {
      title: req.body.title,
      description: req.body.description || '',
      order: course.modules.length,
      lessons: [],
    };

    course.modules.push(newModule);
    await course.save();

    res.status(201).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error adding module',
    });
  }
};

// @desc    Update module (admin)
// @route   PUT /api/courses/:id/modules/:moduleId
exports.updateModule = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) {
      return res.status(404).json({
        success: false,
        message: 'Module not found',
      });
    }

    if (req.body.title) mod.title = req.body.title;
    if (req.body.description !== undefined) mod.description = req.body.description;
    if (req.body.order !== undefined) mod.order = req.body.order;

    await course.save();

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating module',
    });
  }
};

// @desc    Delete module (admin)
// @route   DELETE /api/courses/:id/modules/:moduleId
exports.deleteModule = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    course.modules.pull({ _id: req.params.moduleId });
    await course.save();

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting module',
    });
  }
};

// @desc    Add lesson to module (admin)
// @route   POST /api/courses/:id/modules/:moduleId/lessons
exports.addLesson = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) {
      return res.status(404).json({
        success: false,
        message: 'Module not found',
      });
    }

    const newLesson = {
      title: req.body.title,
      videoUrl: req.body.videoUrl || '',
      description: req.body.description || '',
      duration: req.body.duration || '0:00',
      order: mod.lessons.length,
    };

    mod.lessons.push(newLesson);
    await course.save();

    res.status(201).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error adding lesson',
    });
  }
};

// @desc    Update lesson (admin)
// @route   PUT /api/courses/:id/modules/:moduleId/lessons/:lessonId
exports.updateLesson = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) {
      return res.status(404).json({
        success: false,
        message: 'Module not found',
      });
    }

    const lesson = mod.lessons.id(req.params.lessonId);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found',
      });
    }

    if (req.body.title) lesson.title = req.body.title;
    if (req.body.videoUrl !== undefined) lesson.videoUrl = req.body.videoUrl;
    if (req.body.description !== undefined) lesson.description = req.body.description;
    if (req.body.duration) lesson.duration = req.body.duration;
    if (req.body.order !== undefined) lesson.order = req.body.order;

    await course.save();

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating lesson',
    });
  }
};

// @desc    Delete lesson (admin)
// @route   DELETE /api/courses/:id/modules/:moduleId/lessons/:lessonId
exports.deleteLesson = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found',
      });
    }

    const mod = course.modules.id(req.params.moduleId);
    if (!mod) {
      return res.status(404).json({
        success: false,
        message: 'Module not found',
      });
    }

    mod.lessons.pull({ _id: req.params.lessonId });
    await course.save();

    res.status(200).json({
      success: true,
      data: course,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting lesson',
    });
  }
};

// @desc    Get all courses for admin (including unpublished)
// @route   GET /api/courses/admin/all
exports.getAdminCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      data: courses,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};
