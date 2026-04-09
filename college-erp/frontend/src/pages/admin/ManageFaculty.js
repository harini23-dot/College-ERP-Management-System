import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const DEPTS = ['CSE', 'ECE', 'MECH', 'CIVIL', 'IT', 'MBA'];
const DESIGNATIONS = ['Assistant Professor', 'Associate Professor', 'Professor', 'HOD', 'Dean'];

export default function ManageFaculty() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editFaculty, setEditFaculty] = useState(null);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: 'faculty123', employeeId: '', department: 'CSE', designation: 'Assistant Professor', qualification: '', specialization: '', experience: 0 });

  const fetchFaculty = async () => {
    try {
      setLoading(true);
      const res = await api.get('/faculty');
      setFaculty(res.data);
    } catch { toast.error('Failed to load faculty'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchFaculty(); }, []);

  const openAdd = () => { setEditFaculty(null); setForm({ name: '', email: '', password: 'faculty123', employeeId: '', department: 'CSE', designation: 'Assistant Professor', qualification: '', specialization: '', experience: 0 }); setShowModal(true); };
  const openEdit = f => { setEditFaculty(f); setForm({ name: f.user?.name, email: f.user?.email, department: f.department, designation: f.designation, qualification: f.qualification || '', specialization: f.specialization || '', experience: f.experience || 0 }); setShowModal(true); };

  const submit = async e => {
    e.preventDefault();
    try {
      if (editFaculty) { await api.put(`/faculty/${editFaculty._id}`, form); toast.success('Faculty updated!'); }
      else { await api.post('/faculty', form); toast.success('Faculty added!'); }
      setShowModal(false); fetchFaculty();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const del = async id => {
    if (!window.confirm('Delete this faculty?')) return;
    try { await api.delete(`/faculty/${id}`); toast.success('Deleted!'); fetchFaculty(); }
    catch { toast.error('Delete failed'); }
  };

  const filtered = faculty.filter(f => f.user?.name?.toLowerCase().includes(search.toLowerCase()) || f.employeeId?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="page-header">
        <div><h1>Manage Faculty</h1><p>{faculty.length} faculty members</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Faculty</button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <input style={{ width: '100%', padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} placeholder="🔍 Search by name or employee ID..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="card">
        {loading ? <div className="loading"><div className="spinner" /></div> :
          filtered.length === 0 ? <div className="empty-state"><div className="icon">👩‍🏫</div><h3>No Faculty Found</h3></div> :
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>Faculty</th><th>Employee ID</th><th>Department</th><th>Designation</th><th>Experience</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.map(f => (
                  <tr key={f._id}>
                    <td><div style={{ fontWeight: 600 }}>{f.user?.name}</div><div style={{ fontSize: 12, color: '#718096' }}>{f.user?.email}</div></td>
                    <td><span className="badge badge-green">{f.employeeId}</span></td>
                    <td>{f.department}</td>
                    <td>{f.designation}</td>
                    <td>{f.experience} yrs</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => openEdit(f)}>✏️ Edit</button>
                        <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => del(f._id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>{editFaculty ? 'Edit Faculty' : 'Add New Faculty'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={submit}>
              <div className="grid-2">
                <div className="form-group"><label>Full Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required /></div>
              </div>
              {!editFaculty && (
                <div className="grid-2">
                  <div className="form-group"><label>Password</label><input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required /></div>
                  <div className="form-group"><label>Employee ID</label><input value={form.employeeId} onChange={e => setForm({ ...form, employeeId: e.target.value })} required /></div>
                </div>
              )}
              <div className="grid-2">
                <div className="form-group"><label>Department</label>
                  <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                    {DEPTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Designation</label>
                  <select value={form.designation} onChange={e => setForm({ ...form, designation: e.target.value })}>
                    {DESIGNATIONS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Qualification</label><input value={form.qualification} onChange={e => setForm({ ...form, qualification: e.target.value })} placeholder="M.Tech, Ph.D..." /></div>
                <div className="form-group"><label>Specialization</label><input value={form.specialization} onChange={e => setForm({ ...form, specialization: e.target.value })} /></div>
              </div>
              <div className="form-group"><label>Experience (years)</label><input type="number" value={form.experience} onChange={e => setForm({ ...form, experience: Number(e.target.value) })} min={0} /></div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editFaculty ? 'Update' : 'Add Faculty'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
