const mongoose = require('mongoose');

const marksSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  subject: { type: mongoose.Schema.Types.ObjectId, ref: 'Subject', required: true },
  semester: { type: Number, required: true },
  internalMarks: { type: Number, default: 0 },
  externalMarks: { type: Number, default: 0 },
  totalMarks: { type: Number, default: 0 },
  grade: { type: String, default: '' },
  gradePoint: { type: Number, default: 0 },
  isPublished: { type: Boolean, default: false },
  academicYear: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

// Auto-calculate grade
marksSchema.pre('save', function (next) {
  const total = this.internalMarks + this.externalMarks;
  this.totalMarks = total;
  const percent = (total / 100) * 100;
  if (percent >= 90) { this.grade = 'S'; this.gradePoint = 10; }
  else if (percent >= 80) { this.grade = 'A'; this.gradePoint = 9; }
  else if (percent >= 70) { this.grade = 'B'; this.gradePoint = 8; }
  else if (percent >= 60) { this.grade = 'C'; this.gradePoint = 7; }
  else if (percent >= 50) { this.grade = 'D'; this.gradePoint = 6; }
  else { this.grade = 'F'; this.gradePoint = 0; }
  next();
});

module.exports = mongoose.model('Marks', marksSchema);
