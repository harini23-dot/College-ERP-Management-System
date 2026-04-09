import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function AttendanceReports() {
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [report, setReport] = useState([]);
  const [lowAttendance, setLowAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [threshold] = useState(75);

  useEffect(() => {
    api.get('/subjects').then(r => setSubjects(r.data)).catch(() => {});
    api.get('/attendance/low-attendance', { params: { threshold } }).then(r => setLowAttendance(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedSubject) return;
    setLoading(true);
    api.get(`/attendance/subject/${selectedSubject}`)
      .then(r => {
        // Summarize by student
        const map = {};
        r.data.forEach(a => {
          const key = a.student?._id;
          if (!map[key]) map[key] = { name: a.student?.user?.name, regNo: a.student?.regNumber, total: 0, present: 0 };
          map[key].total++;
          if (a.status === 'Present') map[key].present++;
        });
        const result = Object.values(map).map(m => ({ ...m, percentage: m.total > 0 ? +((m.present / m.total) * 100).toFixed(1) : 0 }));
        setReport(result.sort((a, b) => a.percentage - b.percentage));
      })
      .catch(() => toast.error('Failed to load report'))
      .finally(() => setLoading(false));
  }, [selectedSubject]);

  const chartData = report.map(r => ({ name: r.name?.split(' ')[0], pct: r.percentage }));

  return (
    <div>
      <div className="page-header">
        <div><h1>Attendance Reports</h1><p>Monitor student attendance and identify low attendance</p></div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label>Select Subject for Report</label>
          <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)} style={{ maxWidth: 400 }}>
            <option value="">-- Select Subject --</option>
            {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
          </select>
        </div>
      </div>

      {selectedSubject && !loading && report.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Attendance % by Student</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f5" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
              <Tooltip formatter={(v) => `${v}%`} />
              <ReferenceLine y={75} stroke="#e74c3c" strokeDasharray="4 4" label={{ value: '75%', fill: '#e74c3c', fontSize: 12 }} />
              <Bar dataKey="pct" fill="#1e3a5f" radius={[4,4,0,0]}
                label={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {selectedSubject && (
        <div className="card" style={{ marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Student-wise Report</h3>
          {loading ? <div className="loading"><div className="spinner" /></div> :
            report.length === 0 ? <div className="empty-state"><div className="icon">📊</div><h3>No attendance data</h3></div> :
            <table>
              <thead><tr><th>Student</th><th>Reg. No.</th><th>Total Classes</th><th>Present</th><th>Absent</th><th>Percentage</th><th>Status</th></tr></thead>
              <tbody>
                {report.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600 }}>{r.name}</td>
                    <td style={{ fontSize: 13, color: '#718096' }}>{r.regNo}</td>
                    <td>{r.total}</td>
                    <td style={{ color: '#27ae60', fontWeight: 600 }}>{r.present}</td>
                    <td style={{ color: '#e74c3c', fontWeight: 600 }}>{r.total - r.present}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${r.percentage}%`, background: r.percentage >= 75 ? '#27ae60' : '#e74c3c', borderRadius: 4 }} />
                        </div>
                        <span style={{ fontWeight: 700, color: r.percentage >= 75 ? '#27ae60' : '#e74c3c', minWidth: 44 }}>{r.percentage}%</span>
                      </div>
                    </td>
                    <td><span className={`badge ${r.percentage >= 75 ? 'badge-green' : 'badge-red'}`}>{r.percentage >= 75 ? 'Regular' : 'Low'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          }
        </div>
      )}

      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>⚠️ Low Attendance Alert</h3>
        <p style={{ fontSize: 13, color: '#718096', marginBottom: 16 }}>Students below {threshold}% across all subjects</p>
        {lowAttendance.length === 0 ? (
          <div className="empty-state" style={{ padding: '30px' }}><div className="icon">✅</div><h3>All students have good attendance!</h3></div>
        ) : (
          <table>
            <thead><tr><th>Student</th><th>Subject</th><th>Attendance %</th></tr></thead>
            <tbody>
              {lowAttendance.map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{r.student?.user?.name || 'Unknown'}</td>
                  <td>{r.subject?.name}</td>
                  <td><span className="badge badge-red">{r.percentage}%</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
