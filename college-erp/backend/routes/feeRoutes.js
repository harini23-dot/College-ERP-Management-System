const express = require('express');
const router = express.Router();
const Fee = require('../models/Fee');
const { protect, authorize } = require('../middleware/auth');
const Student = require('../models/Student');

router.get('/', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, semester, academicYear } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (semester) filter.semester = Number(semester);
    if (academicYear) filter.academicYear = academicYear;
    const fees = await Fee.find(filter).populate({ path: 'student', populate: { path: 'user', select: 'name email' } });
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const fees = await Fee.find({ student: req.params.studentId }).sort({ createdAt: -1 });
    res.json(fees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, authorize('admin'), async (req, res) => {
  try {
    const fee = await Fee.create(req.body);
    res.status(201).json(fee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/pay', protect, authorize('admin'), async (req, res) => {
  try {
    const { paidAmount, transactionId } = req.body;
    const fee = await Fee.findById(req.params.id);
    if (!fee) return res.status(404).json({ message: 'Fee record not found' });
    fee.paidAmount += paidAmount;
    fee.transactionId = transactionId || '';
    fee.paidDate = new Date();
    await fee.save();
    res.json(fee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Fee.findByIdAndDelete(req.params.id);
    res.json({ message: 'Fee record deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
