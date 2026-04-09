import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function FacultyDashboard() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/subjects');
        setSubjects(res.data);
      } catch (e) {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Welcome, {user?.name} 👋</h1>
          <p>Faculty Portal — Manage attendance and marks</p>
        </div>
        <span className="badge badge-green">Faculty</span>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        {[
          { icon: '📚', label: 'My Subjects', value: subjects.length, color: '#3498db', link: '/faculty/attendance' },
          { icon: '✅', label: 'Mark Attendance', value: 'Today', color: '#27ae60', link: '/faculty/attendance' },
          { icon: '📝', label: 'Enter Marks', value: 'Pending', color: '#f39c12', link: '/faculty/marks' },
        ].map(c => (
          <a key={c.label} href={c.link} style={{ textDecoration: 'none' }}>
            <div className="card" style={{ borderLeft: `4px solid ${c.color}`, cursor: 'pointer', transition: 'transform 0.2s' }}
              onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <p style={{ fontSize: 12, color: '#718096', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{c.label}</p>
                  <h2 style={{ fontSize: 28, fontWeight: 800, color: c.color, marginTop: 6 }}>{c.value}</h2>
                </div>
                <span style={{ fontSize: 36 }}>{c.icon}</span>
              </div>
            </div>
          </a>
        ))}
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>My Subjects</h3>
          {subjects.length === 0 ? (
            <div className="empty-state"><div className="icon">📚</div><p>No subjects assigned yet</p></div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {subjects.slice(0, 5).map(s => (
                <div key={s._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', background: '#f7fafc', borderRadius: 8 }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{s.name}</div>
                    <div style={{ fontSize: 12, color: '#718096' }}>{s.code} · Sem {s.semester}</div>
                  </div>
                  <span className={`badge ${s.type === 'Lab' ? 'badge-orange' : 'badge-blue'}`}>{s.type}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: '✅ Mark Today\'s Attendance', href: '/faculty/attendance', color: '#27ae60' },
              { label: '📝 Enter Exam Marks', href: '/faculty/marks', color: '#3498db' },
              { label: '📈 View Attendance Reports', href: '/faculty/reports', color: '#9b59b6' },
            ].map(a => (
              <a key={a.label} href={a.href} style={{ padding: '14px 18px', background: a.color + '12', color: a.color, borderRadius: 10, fontSize: 14, fontWeight: 600, border: `1px solid ${a.color}25`, textDecoration: 'none', display: 'block' }}>
                {a.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
