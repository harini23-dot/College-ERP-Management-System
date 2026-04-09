const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');
const { protect, authorize } = require('../middleware/auth');

// Mark attendance (faculty)
router.post('/mark', protect, authorize('faculty', 'admin'), async (req, res) => {
  try {
    const { subjectId, date, attendanceList, semester } = req.body;
    const faculty = await Faculty.findOne({ user: req.user._id });
    
    const records = attendanceList.map(item => ({
      student: item.studentId,
      subject: subjectId,
      faculty: faculty ? faculty._id : req.body.facultyId,
      date: new Date(date),
      status: item.status,
      semester
    }));

    // Delete existing attendance for that day and subject
    await Attendance.deleteMany({ subject: subjectId, date: new Date(date) });
    await Attendance.insertMany(records);
    res.status(201).json({ message: 'Attendance marked successfully', count: records.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get attendance by subject
router.get('/subject/:subjectId', protect, async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = { subject: req.params.subjectId };
    if (startDate && endDate) {
      filter.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    const attendance = await Attendance.find(filter)
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .sort({ date: -1 });
    res.json(attendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get student attendance summary
router.get('/student/:studentId', protect, async (req, res) => {
  try {
    const { semester } = req.query;
    const filter = { student: req.params.studentId };
    if (semester) filter.semester = Number(semester);
    
    const attendance = await Attendance.find(filter).populate('subject', 'name code');
    
    // Group by subject
    const summary = {};
    attendance.forEach(record => {
      const subKey = record.subject._id.toString();
      if (!summary[subKey]) {
        summary[subKey] = {
          subject: record.subject,
          total: 0, present: 0, absent: 0, late: 0
        };
      }
      summary[subKey].total++;
      if (record.status === 'Present') summary[subKey].present++;
      else if (record.status === 'Absent') summary[subKey].absent++;
      else if (record.status === 'Late') summary[subKey].late++;
    });

    const result = Object.values(summary).map(s => ({
      ...s,
      percentage: s.total > 0 ? ((s.present / s.total) * 100).toFixed(1) : 0
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get low attendance students
router.get('/low-attendance', protect, authorize('admin', 'faculty'), async (req, res) => {
  try {
    const { subjectId, threshold = 75 } = req.query;
    const filter = subjectId ? { subject: subjectId } : {};
    const attendance = await Attendance.find(filter).populate('student').populate('subject', 'name code');

    const studentMap = {};
    attendance.forEach(record => {
      const key = `${record.student._id}-${record.subject._id}`;
      if (!studentMap[key]) studentMap[key] = { student: record.student, subject: record.subject, total: 0, present: 0 };
      studentMap[key].total++;
      if (record.status === 'Present') studentMap[key].present++;
    });

    const lowAttendance = Object.values(studentMap)
      .map(s => ({ ...s, percentage: ((s.present / s.total) * 100).toFixed(1) }))
      .filter(s => parseFloat(s.percentage) < threshold);

    res.json(lowAttendance);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
