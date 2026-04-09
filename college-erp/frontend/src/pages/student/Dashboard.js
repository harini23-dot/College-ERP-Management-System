import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [fees, setFees] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const meRes = await api.get('/auth/me');
        const p = meRes.data.profile;
        setProfile(p);
        if (p?._id) {
          const [attRes, marksRes, feeRes] = await Promise.all([
            api.get(`/attendance/student/${p._id}`),
            api.get(`/marks/student/${p._id}`),
            api.get(`/fees/student/${p._id}`)
          ]);
          setAttendance(attRes.data);
          setMarks(marksRes.data.marks || []);
          setFees(feeRes.data);
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const avgAttendance = attendance.length > 0
    ? (attendance.reduce((a, b) => a + parseFloat(b.percentage || 0), 0) / attendance.length).toFixed(1)
    : 0;
  const pendingFees = fees.filter(f => f.status !== 'Paid').length;
  const cgpa = marks.length > 0 ? (marks.reduce((a, m) => a + m.gradePoint, 0) / marks.length).toFixed(2) : '—';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.name} 👋</h1>
          <p>{profile?.department} · Semester {profile?.semester} · {profile?.batch}</p>
        </div>
        <span className="badge badge-blue">{profile?.regNumber}</span>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          { icon: '📊', label: 'Avg Attendance', value: `${avgAttendance}%`, color: parseFloat(avgAttendance) >= 75 ? '#27ae60' : '#e74c3c' },
          { icon: '🎯', label: 'CGPA', value: cgpa, color: '#3498db' },
          { icon: '📚', label: 'Subjects', value: attendance.length, color: '#9b59b6' },
          { icon: '💰', label: 'Fee Pending', value: pendingFees > 0 ? `${pendingFees} dues` : 'Cleared', color: pendingFees > 0 ? '#e74c3c' : '#27ae60' },
        ].map(c => (
          <div key={c.label} className="card" style={{ borderLeft: `4px solid ${c.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: 12, color: '#718096', fontWeight: 600, textTransform: 'uppercase' }}>{c.label}</p>
                <h2 style={{ fontSize: 26, fontWeight: 800, color: c.color, marginTop: 6 }}>{c.value}</h2>
              </div>
              <span style={{ fontSize: 32 }}>{c.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>📊 Attendance Summary</h3>
          {attendance.length === 0 ? (
            <div className="empty-state" style={{ padding: 30 }}><div className="icon">📊</div><p>No attendance data yet</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {attendance.map(a => (
                <div key={a.subject?._id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ fontWeight: 600 }}>{a.subject?.name}</span>
                    <span style={{ fontWeight: 700, color: parseFloat(a.percentage) >= 75 ? '#27ae60' : '#e74c3c' }}>{a.percentage}%</span>
                  </div>
                  <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${a.percentage}%`, background: parseFloat(a.percentage) >= 75 ? '#27ae60' : '#e74c3c', borderRadius: 4, transition: 'width 0.5s' }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>🎯 Recent Results</h3>
          {marks.length === 0 ? (
            <div className="empty-state" style={{ padding: 30 }}><div className="icon">📝</div><p>No published results yet</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {marks.slice(0, 5).map(m => {
                const gradeColor = { S: '#27ae60', A: '#3498db', B: '#9b59b6', C: '#f39c12', D: '#e67e22', F: '#e74c3c' }[m.grade] || '#718096';
                return (
                  <div key={m._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 12px', background: '#f7fafc', borderRadius: 8 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{m.subject?.name}</div>
                      <div style={{ fontSize: 12, color: '#718096' }}>{m.subject?.code} · {m.totalMarks}/100</div>
                    </div>
                    <span style={{ background: gradeColor + '20', color: gradeColor, padding: '4px 12px', borderRadius: 20, fontWeight: 800, fontSize: 16 }}>{m.grade}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div style={{ marginTop: 20 }}>
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Quick Links</h3>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {[
              { label: '📊 View Attendance', href: '/student/attendance', color: '#27ae60' },
              { label: '🎯 View Marks', href: '/student/marks', color: '#3498db' },
              { label: '📅 Timetable', href: '/student/timetable', color: '#9b59b6' },
              { label: '💰 Fee Status', href: '/student/fees', color: '#e74c3c' },
            ].map(a => (
              <a key={a.label} href={a.href} style={{ padding: '12px 20px', background: a.color + '12', color: a.color, borderRadius: 10, fontWeight: 600, fontSize: 14, border: `1px solid ${a.color}25`, textDecoration: 'none' }}>
                {a.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
