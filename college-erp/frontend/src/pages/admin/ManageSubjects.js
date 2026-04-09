import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const DEPTS = ['CSE', 'ECE', 'MECH', 'CIVIL', 'IT', 'MBA'];

export default function ManageSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editSub, setEditSub] = useState(null);
  const [filterDept, setFilterDept] = useState('');
  const [form, setForm] = useState({ name: '', code: '', department: 'CSE', semester: 1, credits: 3, type: 'Theory', faculty: '', maxInternal: 40, maxExternal: 60 });

  const fetchAll = async () => {
    try {
      setLoading(true);
      const params = filterDept ? { department: filterDept } : {};
      const [subRes, facRes] = await Promise.all([api.get('/subjects', { params }), api.get('/faculty')]);
      setSubjects(subRes.data);
      setFaculty(facRes.data);
    } catch { toast.error('Failed to load data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [filterDept]);

  const openAdd = () => { setEditSub(null); setForm({ name: '', code: '', department: 'CSE', semester: 1, credits: 3, type: 'Theory', faculty: '', maxInternal: 40, maxExternal: 60 }); setShowModal(true); };
  const openEdit = s => { setEditSub(s); setForm({ name: s.name, code: s.code, department: s.department, semester: s.semester, credits: s.credits, type: s.type, faculty: s.faculty?._id || '', maxInternal: s.maxInternal, maxExternal: s.maxExternal }); setShowModal(true); };

  const submit = async e => {
    e.preventDefault();
    try {
      if (editSub) { await api.put(`/subjects/${editSub._id}`, form); toast.success('Subject updated!'); }
      else { await api.post('/subjects', form); toast.success('Subject added!'); }
      setShowModal(false); fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const del = async id => {
    if (!window.confirm('Delete this subject?')) return;
    try { await api.delete(`/subjects/${id}`); toast.success('Deleted!'); fetchAll(); }
    catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1>Manage Subjects</h1><p>{subjects.length} subjects configured</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Subject</button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <select style={{ padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} value={filterDept} onChange={e => setFilterDept(e.target.value)}>
            <option value="">All Departments</option>
            {DEPTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? <div className="loading"><div className="spinner" /></div> :
          subjects.length === 0 ? <div className="empty-state"><div className="icon">📚</div><h3>No Subjects Found</h3></div> :
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>Subject</th><th>Code</th><th>Dept</th><th>Sem</th><th>Credits</th><th>Type</th><th>Faculty</th><th>Actions</th></tr></thead>
              <tbody>
                {subjects.map(s => (
                  <tr key={s._id}>
                    <td style={{ fontWeight: 600 }}>{s.name}</td>
                    <td><span className="badge badge-blue">{s.code}</span></td>
                    <td>{s.department}</td>
                    <td>Sem {s.semester}</td>
                    <td>{s.credits}</td>
                    <td><span className={`badge ${s.type === 'Lab' ? 'badge-orange' : s.type === 'Elective' ? 'badge-green' : 'badge-blue'}`}>{s.type}</span></td>
                    <td style={{ fontSize: 13 }}>{s.faculty?.user?.name || <span style={{ color: '#aaa' }}>Not assigned</span>}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => openEdit(s)}>✏️</button>
                        <button className="btn btn-danger" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => del(s._id)}>🗑️</button>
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
              <h2>{editSub ? 'Edit Subject' : 'Add Subject'}</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={submit}>
              <div className="grid-2">
                <div className="form-group"><label>Subject Name</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></div>
                <div className="form-group"><label>Subject Code</label><input value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="CSE301" required /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Department</label>
                  <select value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                    {DEPTS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Semester</label>
                  <select value={form.semester} onChange={e => setForm({ ...form, semester: Number(e.target.value) })}>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Semester {s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Credits</label><input type="number" value={form.credits} onChange={e => setForm({ ...form, credits: Number(e.target.value) })} min={1} max={6} /></div>
                <div className="form-group"><label>Type</label>
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                    <option>Theory</option><option>Lab</option><option>Elective</option>
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Assign Faculty</label>
                <select value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })}>
                  <option value="">-- Select Faculty --</option>
                  {faculty.map(f => <option key={f._id} value={f._id}>{f.user?.name} ({f.department})</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Max Internal Marks</label><input type="number" value={form.maxInternal} onChange={e => setForm({ ...form, maxInternal: Number(e.target.value) })} /></div>
                <div className="form-group"><label>Max External Marks</label><input type="number" value={form.maxExternal} onChange={e => setForm({ ...form, maxExternal: Number(e.target.value) })} /></div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editSub ? 'Update' : 'Add Subject'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
