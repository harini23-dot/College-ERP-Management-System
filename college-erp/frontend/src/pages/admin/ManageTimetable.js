import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const DEPTS = ['CSE','ECE','MECH','CIVIL','IT','MBA'];
const TIMES = [{ start: '08:00', end: '09:00' }, { start: '09:00', end: '10:00' }, { start: '10:15', end: '11:15' }, { start: '11:15', end: '12:15' }, { start: '13:00', end: '14:00' }, { start: '14:00', end: '15:00' }, { start: '15:15', end: '16:15' }];

export default function ManageTimetable() {
  const [entries, setEntries] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [dept, setDept] = useState('CSE');
  const [sem, setSem] = useState(1);
  const [form, setForm] = useState({ department: 'CSE', semester: 1, section: 'A', day: 'Monday', period: 1, startTime: '08:00', endTime: '09:00', subject: '', faculty: '', room: '' });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [ttRes, subRes, facRes] = await Promise.all([
        api.get('/timetable', { params: { department: dept, semester: sem } }),
        api.get('/subjects', { params: { department: dept, semester: sem } }),
        api.get('/faculty')
      ]);
      setEntries(ttRes.data);
      setSubjects(subRes.data);
      setFaculty(facRes.data);
    } catch { toast.error('Failed to load timetable'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, [dept, sem]);

  const submit = async e => {
    e.preventDefault();
    try {
      await api.post('/timetable', { ...form, department: dept, semester: sem });
      toast.success('Entry added!');
      setShowModal(false);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const del = async id => {
    try { await api.delete(`/timetable/${id}`); toast.success('Deleted!'); fetchAll(); }
    catch { toast.error('Failed'); }
  };

  // Build grid
  const grid = {};
  DAYS.forEach(d => { grid[d] = {}; for (let i = 1; i <= 7; i++) grid[d][i] = null; });
  entries.forEach(e => { if (grid[e.day]) grid[e.day][e.period] = e; });

  return (
    <div>
      <div className="page-header">
        <div><h1>Timetable Management</h1><p>Class schedule overview</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Entry</button>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <div className="form-group" style={{ margin: 0, flex: 1 }}>
            <label>Department</label>
            <select value={dept} onChange={e => setDept(e.target.value)}>
              {DEPTS.map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0, flex: 1 }}>
            <label>Semester</label>
            <select value={sem} onChange={e => setSem(Number(e.target.value))}>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div className="card" style={{ overflowX: 'auto' }}>
        {loading ? <div className="loading"><div className="spinner" /></div> : (
          <table>
            <thead>
              <tr>
                <th style={{ minWidth: 100 }}>Day / Period</th>
                {TIMES.map((t, i) => <th key={i} style={{ minWidth: 120, textAlign: 'center' }}>P{i+1}<br /><span style={{ fontWeight: 400, fontSize: 11 }}>{t.start}-{t.end}</span></th>)}
              </tr>
            </thead>
            <tbody>
              {DAYS.map(day => (
                <tr key={day}>
                  <td style={{ fontWeight: 700, color: '#1e3a5f' }}>{day}</td>
                  {Object.entries(grid[day]).map(([period, entry]) => (
                    <td key={period} style={{ padding: 6 }}>
                      {entry ? (
                        <div style={{ background: '#eef4ff', border: '1px solid #c3d9ff', borderRadius: 8, padding: '8px 10px', fontSize: 12 }}>
                          <div style={{ fontWeight: 700, color: '#1e3a5f', marginBottom: 2 }}>{entry.subject?.code}</div>
                          <div style={{ color: '#555', marginBottom: 2 }}>{entry.subject?.name}</div>
                          <div style={{ color: '#888' }}>🏫 {entry.room || '—'}</div>
                          <button onClick={() => del(entry._id)} style={{ marginTop: 4, background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontSize: 11 }}>✕ Remove</button>
                        </div>
                      ) : (
                        <div style={{ height: 60, border: '1px dashed #e2e8f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ccc', fontSize: 20 }}>+</div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2>Add Timetable Entry</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={submit}>
              <div className="grid-2">
                <div className="form-group"><label>Day</label>
                  <select value={form.day} onChange={e => setForm({ ...form, day: e.target.value })}>
                    {DAYS.map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Period</label>
                  <select value={form.period} onChange={e => { const t = TIMES[Number(e.target.value)-1]; setForm({ ...form, period: Number(e.target.value), startTime: t.start, endTime: t.end }); }}>
                    {TIMES.map((t, i) => <option key={i} value={i+1}>Period {i+1} ({t.start}-{t.end})</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Subject</label>
                <select value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} required>
                  <option value="">-- Select Subject --</option>
                  {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
                </select>
              </div>
              <div className="form-group"><label>Faculty</label>
                <select value={form.faculty} onChange={e => setForm({ ...form, faculty: e.target.value })} required>
                  <option value="">-- Select Faculty --</option>
                  {faculty.map(f => <option key={f._id} value={f._id}>{f.user?.name}</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Section</label>
                  <select value={form.section} onChange={e => setForm({ ...form, section: e.target.value })}>
                    {['A','B','C','D'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Room</label><input value={form.room} onChange={e => setForm({ ...form, room: e.target.value })} placeholder="CS-101" /></div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Add Entry</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
