import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const TIMES = ['08:00-09:00', '09:00-10:00', '10:15-11:15', '11:15-12:15', '13:00-14:00', '14:00-15:00', '15:15-16:15'];
const COLORS = ['#3498db', '#27ae60', '#9b59b6', '#f39c12', '#e74c3c', '#1abc9c', '#e67e22'];

export default function MyTimetable() {
  const [timetable, setTimetable] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const meRes = await api.get('/auth/me');
        const p = meRes.data.profile;
        setProfile(p);
        if (p?.department && p?.semester) {
          const res = await api.get('/timetable', { params: { department: p.department, semester: p.semester, section: p.section } });
          setTimetable(res.data);
        }
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const today = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][new Date().getDay()];

  // Build grid
  const grid = {};
  DAYS.forEach(d => { grid[d] = {}; for (let i = 1; i <= 7; i++) grid[d][i] = null; });
  timetable.forEach(e => { if (grid[e.day]) grid[e.day][e.period] = e; });

  // Subject color map
  const subjectColors = {};
  const uniqueSubs = [...new Set(timetable.map(t => t.subject?._id))];
  uniqueSubs.forEach((id, i) => { subjectColors[id] = COLORS[i % COLORS.length]; });

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Timetable</h1>
          <p>{profile?.department} · Semester {profile?.semester} · Section {profile?.section}</p>
        </div>
        <span style={{ background: '#1e3a5f20', color: '#1e3a5f', padding: '6px 16px', borderRadius: 20, fontWeight: 600, fontSize: 14 }}>
          Today: {today}
        </span>
      </div>

      {timetable.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="icon">📅</div><h3>No timetable available yet</h3><p>Your class schedule will appear here once added by admin</p></div></div>
      ) : (
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ tableLayout: 'fixed' }}>
            <thead>
              <tr>
                <th style={{ width: 110 }}>Day</th>
                {TIMES.map((t, i) => (
                  <th key={i} style={{ minWidth: 130, textAlign: 'center', fontWeight: 600 }}>
                    P{i+1}<br /><span style={{ fontWeight: 400, fontSize: 11 }}>{t}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map(day => (
                <tr key={day} style={{ background: day === today ? '#f0f4ff' : 'transparent' }}>
                  <td style={{ fontWeight: 700, color: day === today ? '#1e3a5f' : '#718096', fontSize: 14 }}>
                    {day === today ? `📍 ${day}` : day}
                  </td>
                  {Object.entries(grid[day]).map(([period, entry]) => (
                    <td key={period} style={{ padding: 5 }}>
                      {entry ? (
                        <div style={{ background: (subjectColors[entry.subject?._id] || '#3498db') + '18', border: `1.5px solid ${subjectColors[entry.subject?._id] || '#3498db'}40`, borderLeft: `3px solid ${subjectColors[entry.subject?._id] || '#3498db'}`, borderRadius: 8, padding: '8px 10px' }}>
                          <div style={{ fontWeight: 700, fontSize: 12, color: subjectColors[entry.subject?._id] || '#3498db', marginBottom: 2 }}>{entry.subject?.code}</div>
                          <div style={{ fontSize: 12, color: '#1a1a2e', fontWeight: 600, lineHeight: 1.2 }}>{entry.subject?.name}</div>
                          <div style={{ fontSize: 11, color: '#718096', marginTop: 3 }}>🏫 {entry.room || 'TBD'}</div>
                        </div>
                      ) : (
                        <div style={{ height: 68, border: '1px dashed #e2e8f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e2e8f0', fontSize: 18 }}>—</div>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {timetable.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Subject Legend</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {uniqueSubs.map(id => {
              const entry = timetable.find(t => t.subject?._id === id);
              return (
                <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px', background: '#f7fafc', borderRadius: 8, border: `1px solid ${subjectColors[id]}40` }}>
                  <div style={{ width: 10, height: 10, borderRadius: '50%', background: subjectColors[id] }} />
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{entry?.subject?.code}</span>
                  <span style={{ fontSize: 12, color: '#718096' }}>{entry?.subject?.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
