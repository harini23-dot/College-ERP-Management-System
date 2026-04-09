const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Student = require('../models/Student');
const { protect, authorize } = require('../middleware/auth');

// GET all students (admin)
router.get('/', protect, authorize('admin', 'faculty'), async (req, res) => {
  try {
    const { department, semester, batch } = req.query;
    const filter = {};
    if (department) filter.department = department;
    if (semester) filter.semester = Number(semester);
    if (batch) filter.batch = batch;
    const students = await Student.find(filter).populate('user', 'name email phone').populate('enrolledSubjects');
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single student
router.get('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user', 'name email phone profileImage')
      .populate('enrolledSubjects');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE student (admin)
router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, ...studentData } = req.body;
    const user = await User.create({ name, email, password, role: 'student' });
    const student = await Student.create({ user: user._id, ...studentData });
    res.status(201).json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE student
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE student
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    await User.findByIdAndDelete(student.user);
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Enroll in subjects
router.put('/:id/enroll', protect, authorize('admin'), async (req, res) => {
  try {
    const { subjectIds } = req.body;
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { enrolledSubjects: subjectIds },
      { new: true }
    ).populate('enrolledSubjects');
    res.json(student);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
