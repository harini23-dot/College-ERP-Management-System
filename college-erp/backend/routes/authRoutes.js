const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const { protect } = require('../middleware/auth');

// Generate JWT
const generateToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });

// @POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, ...extra } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already exists' });

    const user = await User.create({ name, email, password, role });

    // Create role-specific profile
    if (role === 'student') {
      await Student.create({
        user: user._id,
        regNumber: extra.regNumber || `REG${Date.now()}`,
        department: extra.department || 'CSE',
        semester: extra.semester || 1,
        batch: extra.batch || '2024-2028',
        section: extra.section || 'A'
      });
    } else if (role === 'faculty') {
      await Faculty.create({
        user: user._id,
        employeeId: extra.employeeId || `EMP${Date.now()}`,
        department: extra.department || 'CSE',
        designation: extra.designation || 'Assistant Professor'
      });
    }

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) return res.status(403).json({ message: 'Account is deactivated' });

    let profile = null;
    if (user.role === 'student') profile = await Student.findOne({ user: user._id });
    if (user.role === 'faculty') profile = await Faculty.findOne({ user: user._id });

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      profile,
      token: generateToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  try {
    const user = req.user;
    let profile = null;
    if (user.role === 'student') profile = await Student.findOne({ user: user._id }).populate('enrolledSubjects');
    if (user.role === 'faculty') profile = await Faculty.findOne({ user: user._id }).populate('assignedSubjects');
    res.json({ ...user.toObject(), profile });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// @PUT /api/auth/change-password
router.put('/change-password', protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
