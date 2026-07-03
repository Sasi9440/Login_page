const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { authenticateToken, authorizeAdmin } = require('../middleware/auth');
const router = express.Router();

// Create course (Admin only)
router.post('/', authenticateToken, authorizeAdmin, async (req, res) => {
  try {
    const { title, description, category, instructor, duration, level, price } = req.body;
    
    const course = new Course({
      title,
      description,
      category,
      instructor,
      duration,
      level,
      price
    });
    
    await course.save();
    res.status(201).json({ message: 'Course created successfully', course });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get all courses
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Enroll in a course
router.post('/enroll/:courseId', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const courseId = req.params.courseId;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    const existingEnrollment = await Enrollment.findOne({ userId, courseId });
    if (existingEnrollment) {
      return res.status(400).json({ message: 'Already enrolled in this course' });
    }

    const enrollment = new Enrollment({ userId, courseId });
    await enrollment.save();

    res.status(201).json({ message: 'Successfully enrolled in course' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get user's enrolled courses
router.get('/my-courses', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    const enrollments = await Enrollment.find({ userId })
      .populate('courseId')
      .sort({ enrolledAt: -1 });

    const courses = enrollments.map(enrollment => ({
      ...enrollment.courseId.toObject(),
      enrollmentId: enrollment._id,
      enrolledAt: enrollment.enrolledAt,
      progress: enrollment.progress,
      status: enrollment.status
    }));

    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;