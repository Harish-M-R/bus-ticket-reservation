const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const { sendOTP: sendSMSOTP } = require('../services/sms');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// DEVELOPMENT: Direct login without OTP
router.post('/dev-login', async (req, res) => {
  try {
    // Only allow in development mode
    if (process.env.NODE_ENV !== 'development') {
      return res.status(403).json({ message: 'This endpoint is only available in development mode' });
    }

    const { mobile } = req.body;

    if (!mobile || !/^[0-9]{10}$/.test(mobile)) {
      return res.status(400).json({ message: 'Valid 10-digit mobile number required' });
    }

    let user = await User.findOne({ mobile });
    
    if (!user) {
      user = new User({ 
        mobile,
        isVerified: true 
      });
      await user.save();
    } else {
      user.isVerified = true;
      await user.save();
    }

    const token = generateToken(user._id);

    console.log('🔓 DEV LOGIN: User logged in without OTP:', mobile);

    res.json({
      success: true,
      message: 'Development login successful',
      token,
      user: {
        id: user._id,
        mobile: user.mobile,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/send-otp', async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile || !/^[0-9]{10}$/.test(mobile)) {
      return res.status(400).json({ message: 'Valid 10-digit mobile number required' });
    }

    let user = await User.findOne({ mobile });
    
    if (!user) {
      user = new User({ mobile });
    }

    const otp = user.generateOTP();
    await user.save();

    console.log('Generated OTP for ' + mobile + ': ' + otp);

    try {
      console.log('Attempting to send SMS via Twilio/Fast2SMS...');
      await sendSMSOTP(mobile, otp);
      console.log('SMS sent successfully');
      
      res.json({ 
        success: true, 
        message: 'OTP sent successfully to your mobile number'
      });
    } catch (smsError) {
      console.error('SMS Error:', smsError.message);
      
      if (process.env.NODE_ENV === 'development') {
        console.log('⚠️  SMS FAILED - DEV MODE - OTP: ' + otp);
        return res.json({ 
          success: true, 
          message: 'OTP generated (SMS service error)',
          otp: otp
        });
      }
      
      return res.status(500).json({ 
        message: 'Failed to send OTP via SMS'
      });
    }
  } catch (error) {
    console.error('Send OTP Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/verify-otp', async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({ message: 'Mobile and OTP required' });
    }

    const user = await User.findOne({ mobile });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!user.verifyOTP(otp)) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.isVerified = true;
    user.otp = undefined;
    await user.save();

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        mobile: user.mobile,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/google-login', async (req, res) => {
  try {
    const { email, name, googleId } = req.body;

    let user = await User.findOne({ email });
    
    if (!user) {
      user = new User({ 
        email, 
        name,
        isVerified: true
      });
      await user.save();
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        mobile: user.mobile,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/admin-login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    if (email !== process.env.ADMIN_EMAIL) {
      console.log('Unauthorized admin login attempt:', email);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!admin.isActive) {
      return res.status(403).json({ message: 'Account is deactivated' });
    }

    const isMatch = await admin.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    console.log('✅ Admin login successful:', email);

    const token = generateToken(admin._id);

    res.json({
      success: true,
      message: 'Admin login successful',
      token,
      admin: {
        id: admin._id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});


// Update user profile
router.put('/update-profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    const { name, email } = req.body;

    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    
    await user.save();

    res.json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: user._id,
        mobile: user.mobile,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

