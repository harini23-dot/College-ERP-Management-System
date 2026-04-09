const mongoose = require('mongoose');

const feeSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  academicYear: { type: String, required: true },
  semester: { type: Number, required: true },
  tuitionFee: { type: Number, default: 0 },
  hostelFee: { type: Number, default: 0 },
  examFee: { type: Number, default: 0 },
  otherFee: { type: Number, default: 0 },
  totalAmount: { type: Number, default: 0 },
  paidAmount: { type: Number, default: 0 },
  dueAmount: { type: Number, default: 0 },
  status: { type: String, enum: ['Paid', 'Partial', 'Unpaid'], default: 'Unpaid' },
  dueDate: { type: Date },
  paidDate: { type: Date },
  transactionId: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

feeSchema.pre('save', function (next) {
  this.totalAmount = this.tuitionFee + this.hostelFee + this.examFee + this.otherFee;
  this.dueAmount = this.totalAmount - this.paidAmount;
  if (this.paidAmount >= this.totalAmount) this.status = 'Paid';
  else if (this.paidAmount > 0) this.status = 'Partial';
  else this.status = 'Unpaid';
  next();
});

module.exports = mongoose.model('Fee', feeSchema);
