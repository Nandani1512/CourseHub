const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

// Load models
const User = require('./models/User');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');
const Progress = require('./models/Progress');

// Load env vars
dotenv.config();

// Connect to DB
connectDB();

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany();
    await Course.deleteMany();
    await Enrollment.deleteMany();
    await Progress.deleteMany();

    console.log('🧹 Existing data cleared.');

    // 1. Create Admin User
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@coursehub.com',
      password: 'password123',
      role: 'admin',
      isVerified: true
    });

    // 2. Create Student User
    const student = await User.create({
      name: 'Test Student',
      email: 'student@coursehub.com',
      password: 'password123',
      role: 'user',
      isVerified: true
    });

    console.log('👤 Users created.');

    // 3. Create Courses
    const courses = await Course.create([
      {
        title: 'Fullstack React & Node.js Masterclass',
        description: 'Learn to build complete web applications from scratch using MongoDB, Express, React, and Node.js. This course covers everything from basic routing to advanced authentication and deployment.',
        price: 99.99,
        thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&q=80',
        category: 'Web Development',
        level: 'Intermediate',
        instructor: 'Sarah Jenkins',
        isPublished: true,
        modules: [
          {
            title: 'Getting Started',
            description: 'Introduction and setup',
            order: 0,
            lessons: [
              { title: 'Course Overview', videoUrl: 'https://www.youtube.com/watch?v=PkZNo7MFNFg', description: 'What we will build in this course.', duration: '5:30', order: 0 },
              { title: 'Environment Setup', videoUrl: 'https://www.youtube.com/watch?v=pKd0Rpw7O48', description: 'Installing Node and VS Code.', duration: '12:15', order: 1 }
            ]
          },
          {
            title: 'Backend Fundamentals',
            description: 'Building APIs with Express',
            order: 1,
            lessons: [
              { title: 'Intro to Express', videoUrl: 'https://www.youtube.com/watch?v=L72fhGm1tfE', description: 'Creating your first server.', duration: '18:40', order: 0 },
              { title: 'Routing & Controllers', videoUrl: 'https://www.youtube.com/watch?v=pKd0Rpw7O48', description: 'Structuring your backend.', duration: '22:10', order: 1 }
            ]
          }
        ]
      },
      {
        title: 'Advanced UI/UX Design with Figma',
        description: 'Master the art of designing beautiful user interfaces. Learn about typography, color theory, layout, and how to create interactive prototypes that wow clients.',
        price: 79.99,
        thumbnail: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&q=80',
        category: 'Design',
        level: 'Beginner',
        instructor: 'Alex Rivera',
        isPublished: true,
        modules: [
          {
            title: 'Figma Basics',
            description: 'Navigating the interface',
            order: 0,
            lessons: [
              { title: 'Introduction to Figma', videoUrl: 'https://www.youtube.com/watch?v=HZuk6Wkx_Eg', description: 'A tour of the Figma editor.', duration: '15:20', order: 0 },
              { title: 'Frames and Auto Layout', videoUrl: 'https://www.youtube.com/watch?v=5xaoi9k_878', description: 'Building responsive layouts.', duration: '25:00', order: 1 }
            ]
          }
        ]
      },
      {
        title: 'Machine Learning for Everyone',
        description: 'A beginner-friendly introduction to Machine Learning using Python. No complex math required, just practical, hands-on coding.',
        price: 149.99,
        thumbnail: 'https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=800&q=80',
        category: 'Machine Learning',
        level: 'Intermediate',
        instructor: 'Dr. Emily Chen',
        isPublished: true,
        modules: [
          {
            title: 'Python Crash Course',
            description: 'Quick review of Python',
            order: 0,
            lessons: [
              { title: 'Python Basics', videoUrl: 'https://www.youtube.com/watch?v=kqtD5dpn9C8', description: 'Variables and loops.', duration: '45:00', order: 0 }
            ]
          }
        ]
      }
    ]);

    // Update total lessons count based on pre-save hook
    for (let course of courses) {
      await course.save();
    }

    console.log('📚 Courses created.');

    console.log('✅ Seeding complete!');
    console.log('---------------------------------');
    console.log('Admin Email:', admin.email);
    console.log('Student Email:', student.email);
    console.log('Password (for both): password123');
    console.log('---------------------------------');
    process.exit();
  } catch (err) {
    console.error('❌ Error with data seeding:', err);
    process.exit(1);
  }
};

seedData();
