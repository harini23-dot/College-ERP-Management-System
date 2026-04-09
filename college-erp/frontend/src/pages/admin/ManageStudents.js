import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const DEPTS = ['CSE', 'ECE', 'MECH', 'CIVIL', 'IT', 'MBA'];

export default function ManageStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editStudent, setEditStudent] = useState(null);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', password: 'student123', regNumber: '',
    department: 'CSE', semester: 1, batch: '2024-2028', section: 'A',
    gender: 'Male', fatherName: '', phone: ''
  });

  const fetch = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterDept) params.department = filterDept;
      const res = await api.get('/students', { params });
      setStudents(res.data);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, [filterDept]);

  const openAdd = () => { setEditStudent(null); setForm({ name: '', email: '', password: 'student123', regNumber: '', department: 'CSE', semester: 1, batch: '2024-2028', section: 'A', gender: 'Male', fatherName: '', phone: '' }); setShowModal(true); };
  const openEdit = (s) => { setEditStudent(s); setForm({ name: s.user?.name, email: s.user?.email, department: s.department, semester: s.semester, batch: s.batch, section: s.section, gender: s.gender || 'Male', fatherName: s.fatherName || '', phone: s.user?.phone || '' }); setShowModal(true); };

  const submit = async e => {
    e.preventDefault();
    try {
      if (editStudent) {
        await api.put(`/students/${editStudent._id}`, form);
        toast.success('Student updated!');
      } else {
        await api.post('/students', form);
        toast.success('Student added!');
      }
      setShowModal(false);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving student');
    }
  };

  const del = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await api.delete(`/students/${id}`);
      toast.success('Deleted!');
      fetch();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const filtered = students.filter(s =>
    s.user?.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.regNumber?.toLowerCase().includes(search.toLowerCase()) ||
    s.user?.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div><h1>Manage Students</h1><p>{students.length} students enrolled</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Student</button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <input style={{ flex: 1, minWidth: 200, padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} placeholder="🔍 Search by name, reg no, email..." value={search} onChange={e => setSearch(e.target.value)} />
          <select style={{ padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} value={filterDept} onChange={e => setFilterDept(e.target.value)}>
            <option value="">All Departments</option>
            {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="icon">🎓</div><h3>No Students Found</h3><p>Add your first student to get started</p></div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Student</th><th>Reg. Number</th><th>Department</th><th>Semester</th><th>Batch</th><th>Section</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => (
                  <tr key={s._id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{s.user?.name}</div>
                      <div style={{ fontSize: 12, color: '#718096' }}>{s.user?.email}</div>
                    </td>
                    <td><span className="badge badge-blue">{s.regNumber}</span></td>
                    <td>{s.department}</td>
                    <td>Sem {s.semester}</td>
                    <td>{s.batch}</td>
                    <td>{s.section}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => openEdit(s)}>✏️ Edit</button>
                        <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => del(s._id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editStudent ? 'Edit Student' : 'Add New Student'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={submit}>
              <div className="grid-2">
                <div className="form-group"><label>Full Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
              </div>
              {!editStudent && (
                <div className="grid-2">
                  <div className="form-group"><label>Password</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></div>
                  <div className="form-group"><label>Reg. Number</label><input value={form.regNumber} onChange={e => setForm({ ...form, regNumber: e.target.value })} required /></div>
                </div>
              )}
              <div className="grid-2">
                <div className="form-group"><label>Department</label>
                  <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                    {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Semester</label>
                  <select value={form.semester} onChange={e => setForm({ ...form, semester: Number(e.target.value) })}>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Batch</label><input value={form.batch} onChange={e => setForm({ ...form, batch: e.target.value })} placeholder="2024-2028" /></div>
                <div className="form-group"><label>Section</label>
                  <select value={form.section} onChange={e => setForm({ ...form, section: e.target.value })}>
                    {['A','B','C','D'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Gender</label>
                  <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div className="form-group"><label>Father's Name</label><input value={form.fatherName} onChange={e => setForm({ ...form, fatherName: e.target.value })} /></div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editStudent ? 'Update' : 'Add Student'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
