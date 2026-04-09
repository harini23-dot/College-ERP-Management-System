const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, unique: true },
  category: { type: String },
  totalCopies: { type: Number, default: 1 },
  availableCopies: { type: Number, default: 1 },
  publisher: { type: String },
  year: { type: Number },
  createdAt: { type: Date, default: Date.now }
});

const issueSchema = new mongoose.Schema({
  book: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  issueDate: { type: Date, default: Date.now },
  dueDate: { type: Date, required: true },
  returnDate: { type: Date },
  fine: { type: Number, default: 0 },
  status: { type: String, enum: ['Issued', 'Returned', 'Overdue'], default: 'Issued' }
});

const Book = mongoose.model('Book', bookSchema);
const Issue = mongoose.model('Issue', issueSchema);

module.exports = { Book, Issue };
