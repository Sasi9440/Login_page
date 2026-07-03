const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Course = require('../models/Course');
const User = require('../models/User');
const Enrollment = require('../models/Enrollment');

const sampleCourses = [
  {
    title: 'JavaScript Fundamentals',
    description: 'Learn the basics of JavaScript programming from scratch',
    category: 'Programming',
    instructor: 'John Smith',
    duration: '8 weeks',
    level: 'Beginner',
    price: 99
  },
  {
    title: 'React Development',
    description: 'Build modern web applications with React.js',
    category: 'Programming',
    instructor: 'Sarah Johnson',
    duration: '10 weeks',
    level: 'Intermediate',
    price: 149
  },
  {
    title: 'UI/UX Design Basics',
    description: 'Learn user interface and user experience design principles',
    category: 'Design',
    instructor: 'Mike Wilson',
    duration: '6 weeks',
    level: 'Beginner',
    price: 79
  },
  {
    title: 'Digital Marketing',
    description: 'Master digital marketing strategies and tools',
    category: 'Marketing',
    instructor: 'Lisa Brown',
    duration: '12 weeks',
    level: 'Intermediate',
    price: 199
  },
  {
    title: 'Data Science with Python',
    description: 'Analyze data and build machine learning models',
    category: 'Data Science',
    instructor: 'David Chen',
    duration: '16 weeks',
    level: 'Advanced',
    price: 299
  }
];

async function populateDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Course.deleteMany({});
    const courses = await Course.insertMany(sampleCourses);
    console.log(`Created ${courses.length} courses`);

    console.log('\nCourses created:');
    courses.forEach(course => {
      console.log(`- ${course.title} (${course.category})`);
    });

  } catch (error) {
    console.error('Error populating database:', error);
  } finally {
    mongoose.connection.close();
  }
}

populateDatabase();