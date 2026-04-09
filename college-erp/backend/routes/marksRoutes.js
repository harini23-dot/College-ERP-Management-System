const express = require('express');
const router = express.Router();
const Marks = require('../models/Marks');
const { protect, authorize } = require('../middleware/auth');
const Student = require('../models/Student');

// Enter/Update marks (faculty/admin)
router.post('/', protect, authorize('faculty', 'admin'), async (req, res) => {
  try {
    const { studentId, subjectId, semester, internalMarks, externalMarks, academicYear } = req.body;
    let marks = await Marks.findOne({ student: studentId, subject: subjectId, semester });
    if (marks) {
      marks.internalMarks = internalMarks;
      marks.externalMarks = externalMarks;
      await marks.save();
    } else {
      marks = await Marks.create({ student: studentId, subject: subjectId, semester, internalMarks, externalMarks, academicYear });
    }
    res.status(201).json(marks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Bulk enter marks
router.post('/bulk', protect, authorize('faculty', 'admin'), async (req, res) => {
  try {
    const { marksList, subjectId, semester, academicYear } = req.body;
    const results = [];
    for (const item of marksList) {
      let marks = await Marks.findOne({ student: item.studentId, subject: subjectId, semester });
      if (marks) {
        marks.internalMarks = item.internalMarks;
        marks.externalMarks = item.externalMarks || 0;
        await marks.save();
      } else {
        marks = await Marks.create({
          student: item.studentId, subject: subjectId,
          semester, internalMarks: item.internalMarks,
          externalMarks: item.externalMarks || 0, academicYear
        });
      }
      results.push(marks);
    }
    res.status(201).json({ message: 'Marks saved', count: results.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get marks by subject
router.get('/subject/:subjectId', protect, async (req, res) => {
  try {
    const { semester } = req.query;
    const filter = { subject: req.params.subjectId };
    if (semester) filter.semester = Number(semester);
    const marks = await Marks.find(filter)
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } });
    res.json(marks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get student marksheet
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const { semester } = req.query;
    const filter = { student: req.params.studentId, isPublished: true };
    if (semester) filter.semester = Number(semester);
    const marks = await Marks.find(filter).populate('subject', 'name code credits type');

    // Calculate CGPA
    let totalCredits = 0, totalGradePoints = 0;
    marks.forEach(m => {
      totalCredits += m.subject.credits || 3;
      totalGradePoints += (m.gradePoint * (m.subject.credits || 3));
    });
    const cgpa = totalCredits > 0 ? (totalGradePoints / totalCredits).toFixed(2) : 0;

    res.json({ marks, cgpa, totalCredits, totalGradePoints });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Publish results (admin)
router.put('/publish', protect, authorize('admin'), async (req, res) => {
  try {
    const { subjectId, semester } = req.body;
    await Marks.updateMany({ subject: subjectId, semester }, { isPublished: true });
    res.json({ message: 'Results published successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
