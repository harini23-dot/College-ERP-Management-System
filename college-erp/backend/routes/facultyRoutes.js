const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Faculty = require('../models/Faculty');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const { department } = req.query;
    const filter = {};
    if (department) filter.department = department;
    const faculty = await Faculty.find(filter).populate('user', 'name email phone').populate('assignedSubjects');
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.id)
      .populate('user', 'name email phone profileImage')
      .populate('assignedSubjects');
    if (!faculty) return res.status(404).json({ message: 'Faculty not found' });
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { name, email, password, ...facultyData } = req.body;
    const user = await User.create({ name, email, password, role: 'faculty' });
    const faculty = await Faculty.create({ user: user._id, ...facultyData });
    res.status(201).json(faculty);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const faculty = await Faculty.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!faculty) return res.status(404).json({ message: 'Faculty not found' });
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.id);
    if (!faculty) return res.status(404).json({ message: 'Faculty not found' });
    await User.findByIdAndDelete(faculty.user);
    await Faculty.findByIdAndDelete(req.params.id);
    res.json({ message: 'Faculty deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Assign subjects to faculty
router.put('/:id/assign-subjects', protect, authorize('admin'), async (req, res) => {
  try {
    const { subjectIds } = req.body;
    const faculty = await Faculty.findByIdAndUpdate(
      req.params.id,
      { assignedSubjects: subjectIds },
      { new: true }
    ).populate('assignedSubjects');
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
