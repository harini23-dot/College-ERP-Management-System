const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  semester: { type: Number, required: true },
  credits: { type: Number, required: true, default: 3 },
  type: { type: String, enum: ['Theory', 'Lab', 'Elective'], default: 'Theory' },
  faculty: { type: mongoose.Schema.Types.ObjectId, ref: 'Faculty' },
  maxInternal: { type: Number, default: 40 },
  maxExternal: { type: Number, default: 60 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Subject', subjectSchema);
