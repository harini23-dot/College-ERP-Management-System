import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ManageLibrary() {
  const [books, setBooks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [students, setStudents] = useState([]);
  const [tab, setTab] = useState('books');
  const [loading, setLoading] = useState(true);
  const [showBookModal, setShowBookModal] = useState(false);
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [search, setSearch] = useState('');
  const [bookForm, setBookForm] = useState({ title: '', author: '', isbn: '', category: 'Computer Science', totalCopies: 1, publisher: '', year: new Date().getFullYear() });
  const [issueForm, setIssueForm] = useState({ bookId: '', studentId: '', dueDate: '' });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [bRes, iRes, sRes] = await Promise.all([api.get('/library/books'), api.get('/library/issues'), api.get('/students')]);
      setBooks(bRes.data); setIssues(iRes.data); setStudents(sRes.data);
    } catch { toast.error('Failed to load library data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const addBook = async e => {
    e.preventDefault();
    try { await api.post('/library/books', { ...bookForm, availableCopies: bookForm.totalCopies }); toast.success('Book added!'); setShowBookModal(false); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const issueBook = async e => {
    e.preventDefault();
    try { await api.post('/library/issue', issueForm); toast.success('Book issued!'); setShowIssueModal(false); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.message || 'Book not available or error'); }
  };

  const returnBook = async id => {
    try { await api.put(`/library/return/${id}`); toast.success('Book returned!'); fetchAll(); }
    catch { toast.error('Return failed'); }
  };

  const filteredBooks = books.filter(b => b.title?.toLowerCase().includes(search.toLowerCase()) || b.author?.toLowerCase().includes(search.toLowerCase()) || b.isbn?.includes(search));

  return (
    <div>
      <div className="page-header">
        <div><h1>Library Management</h1><p>{books.length} books · {issues.filter(i => i.status === 'Issued').length} currently issued</p></div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary" onClick={() => setShowIssueModal(true)}>📤 Issue Book</button>
          <button className="btn btn-outline" onClick={() => setShowBookModal(true)}>+ Add Book</button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 0, marginBottom: 20, background: '#e2e8f0', borderRadius: 10, padding: 4, width: 'fit-content' }}>
        {['books', 'issues'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: '8px 20px', borderRadius: 8, border: 'none', fontWeight: 600, fontSize: 14, cursor: 'pointer', background: tab === t ? 'white' : 'transparent', color: tab === t ? '#1e3a5f' : '#718096', boxShadow: tab === t ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}>
            {t === 'books' ? '📚 Books' : '📤 Issues'}
          </button>
        ))}
      </div>

      {tab === 'books' && (
        <div className="card">
          <input style={{ width: '100%', padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14, marginBottom: 16 }} placeholder="🔍 Search by title, author, ISBN..." value={search} onChange={e => setSearch(e.target.value)} />
          {loading ? <div className="loading"><div className="spinner" /></div> :
            filteredBooks.length === 0 ? <div className="empty-state"><div className="icon">📚</div><h3>No Books Found</h3></div> :
            <table>
              <thead><tr><th>Title</th><th>Author</th><th>ISBN</th><th>Category</th><th>Total</th><th>Available</th></tr></thead>
              <tbody>
                {filteredBooks.map(b => (
                  <tr key={b._id}>
                    <td style={{ fontWeight: 600 }}>{b.title}</td>
                    <td>{b.author}</td>
                    <td style={{ fontSize: 13, color: '#718096' }}>{b.isbn}</td>
                    <td>{b.category}</td>
                    <td>{b.totalCopies}</td>
                    <td><span className={`badge ${b.availableCopies > 0 ? 'badge-green' : 'badge-red'}`}>{b.availableCopies}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        </div>
      )}

      {tab === 'issues' && (
        <div className="card">
          {loading ? <div className="loading"><div className="spinner" /></div> :
            issues.length === 0 ? <div className="empty-state"><div className="icon">📤</div><h3>No Issues Found</h3></div> :
            <table>
              <thead><tr><th>Book</th><th>Student</th><th>Issue Date</th><th>Due Date</th><th>Status</th><th>Fine</th><th>Action</th></tr></thead>
              <tbody>
                {issues.map(i => (
                  <tr key={i._id}>
                    <td style={{ fontWeight: 600 }}>{i.book?.title}</td>
                    <td>{i.student?.user?.name}</td>
                    <td>{new Date(i.issueDate).toLocaleDateString('en-IN')}</td>
                    <td>{new Date(i.dueDate).toLocaleDateString('en-IN')}</td>
                    <td><span className={`badge ${i.status === 'Returned' ? 'badge-green' : i.status === 'Overdue' ? 'badge-red' : 'badge-orange'}`}>{i.status}</span></td>
                    <td>{i.fine > 0 ? <span style={{ color: '#e74c3c', fontWeight: 600 }}>₹{i.fine}</span> : '—'}</td>
                    <td>{i.status === 'Issued' && <button className="btn btn-success" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => returnBook(i._id)}>↩️ Return</button>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        </div>
      )}

      {showBookModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowBookModal(false)}>
          <div className="modal">
            <div className="modal-header"><h2>Add Book</h2><button className="modal-close" onClick={() => setShowBookModal(false)}>✕</button></div>
            <form onSubmit={addBook}>
              <div className="grid-2">
                <div className="form-group"><label>Title</label><input value={bookForm.title} onChange={e => setBookForm({ ...bookForm, title: e.target.value })} required /></div>
                <div className="form-group"><label>Author</label><input value={bookForm.author} onChange={e => setBookForm({ ...bookForm, author: e.target.value })} required /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>ISBN</label><input value={bookForm.isbn} onChange={e => setBookForm({ ...bookForm, isbn: e.target.value })} /></div>
                <div className="form-group"><label>Category</label><input value={bookForm.category} onChange={e => setBookForm({ ...bookForm, category: e.target.value })} /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Publisher</label><input value={bookForm.publisher} onChange={e => setBookForm({ ...bookForm, publisher: e.target.value })} /></div>
                <div className="form-group"><label>Total Copies</label><input type="number" value={bookForm.totalCopies} onChange={e => setBookForm({ ...bookForm, totalCopies: Number(e.target.value) })} min={1} /></div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowBookModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Book</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showIssueModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowIssueModal(false)}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header"><h2>Issue Book</h2><button className="modal-close" onClick={() => setShowIssueModal(false)}>✕</button></div>
            <form onSubmit={issueBook}>
              <div className="form-group"><label>Book</label>
                <select value={issueForm.bookId} onChange={e => setIssueForm({ ...issueForm, bookId: e.target.value })} required>
                  <option value="">-- Select Book --</option>
                  {books.filter(b => b.availableCopies > 0).map(b => <option key={b._id} value={b._id}>{b.title} by {b.author}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Student</label>
                <select value={issueForm.studentId} onChange={e => setIssueForm({ ...issueForm, studentId: e.target.value })} required>
                  <option value="">-- Select Student --</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.user?.name} — {s.regNumber}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Due Date</label><input type="date" value={issueForm.dueDate} onChange={e => setIssueForm({ ...issueForm, dueDate: e.target.value })} required /></div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowIssueModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Issue Book</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
