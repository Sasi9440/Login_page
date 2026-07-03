const express = require('express');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const PendingUser = require('../models/PendingUser');
const User = require('../models/User');
const router = express.Router();

// Generate 6-digit OTP
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Register with email verification
router.post('/register', async (req, res) => {
  try {
    const { email, password, firstName, lastName } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Check if pending verification exists
    const existingPending = await PendingUser.findOne({ email });
    if (existingPending) {
      await PendingUser.deleteOne({ email });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Generate OTP instead of token
    const otp = generateOTP();
    
    // Save pending user with OTP
    const pendingUser = new PendingUser({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      verificationToken: otp
    });
    
    await pendingUser.save();
    
    res.status(200).json({ 
      message: 'OTP sent to your email. Please verify to complete registration.',
      email: email,
      otp: otp // Send OTP to frontend for EmailJS
    });
    
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    
    if (!email || !otp) {
      return res.status(400).json({ message: 'Email and OTP are required' });
    }
    
    // Find pending user with matching email and OTP
    const pendingUser = await PendingUser.findOne({ 
      email: email, 
      verificationToken: otp 
    });
    
    if (!pendingUser) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }
    
    // Create verified user
    const user = new User({
      email: pendingUser.email,
      password: pendingUser.password,
      firstName: pendingUser.firstName,
      lastName: pendingUser.lastName,
      isVerified: true
    });
    
    await user.save();
    
    // Remove pending user
    await PendingUser.deleteOne({ _id: pendingUser._id });
    
    res.status(200).json({ 
      message: 'Email verified successfully. Account created!',
      verified: true
    });
    
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;