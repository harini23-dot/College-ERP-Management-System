const express = require('express');
const router = express.Router();
const { Book, Issue } = require('../models/Library');
const { protect, authorize } = require('../middleware/auth');

// Books
router.get('/books', protect, async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (search) filter.$or = [
      { title: { $regex: search, $options: 'i' } },
      { author: { $regex: search, $options: 'i' } },
      { isbn: { $regex: search, $options: 'i' } }
    ];
    const books = await Book.find(filter);
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/books', protect, authorize('admin'), async (req, res) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/books/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/books/:id', protect, authorize('admin'), async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: 'Book deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Issues
router.get('/issues', protect, async (req, res) => {
  try {
    const { studentId, status } = req.query;
    const filter = {};
    if (studentId) filter.student = studentId;
    if (status) filter.status = status;
    const issues = await Issue.find(filter)
      .populate('book', 'title author isbn')
      .populate({ path: 'student', populate: { path: 'user', select: 'name' } })
      .sort({ issueDate: -1 });
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/issue', protect, authorize('admin'), async (req, res) => {
  try {
    const { bookId, studentId, dueDate } = req.body;
    const book = await Book.findById(bookId);
    if (!book || book.availableCopies < 1) {
      return res.status(400).json({ message: 'Book not available' });
    }
    const issue = await Issue.create({ book: bookId, student: studentId, dueDate });
    book.availableCopies -= 1;
    await book.save();
    res.status(201).json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/return/:issueId', protect, authorize('admin'), async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.issueId).populate('book');
    if (!issue) return res.status(404).json({ message: 'Issue record not found' });
    issue.returnDate = new Date();
    issue.status = 'Returned';
    const daysLate = Math.max(0, Math.ceil((new Date() - new Date(issue.dueDate)) / (1000 * 60 * 60 * 24)));
    issue.fine = daysLate * 2; // ₹2 per day
    await issue.save();
    issue.book.availableCopies += 1;
    await issue.book.save();
    res.json(issue);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
