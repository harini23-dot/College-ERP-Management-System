import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function MyAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const meRes = await api.get('/auth/me');
        const p = meRes.data.profile;
        setProfile(p);
        if (p?._id) {
          const res = await api.get(`/attendance/student/${p._id}`, { params: { semester: p.semester } });
          setAttendance(res.data);
        }
      } catch { toast.error('Failed to load attendance'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const overall = attendance.length > 0
    ? (attendance.reduce((a, b) => a + parseFloat(b.percentage), 0) / attendance.length).toFixed(1)
    : 0;

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1>My Attendance</h1><p>Semester {profile?.semester} attendance records</p></div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: parseFloat(overall) >= 75 ? '#27ae60' : '#e74c3c' }}>{overall}%</div>
          <div style={{ fontSize: 12, color: '#718096' }}>Overall Attendance</div>
        </div>
      </div>

      {parseFloat(overall) < 75 && (
        <div style={{ background: '#fde8e8', border: '1px solid #f5c6c6', borderRadius: 10, padding: '14px 18px', marginBottom: 20, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 24 }}>⚠️</span>
          <div>
            <strong style={{ color: '#e74c3c' }}>Low Attendance Warning</strong>
            <p style={{ fontSize: 13, color: '#c0392b', marginTop: 2 }}>Your attendance is below 75%. Please attend classes regularly to avoid academic penalties.</p>
          </div>
        </div>
      )}

      {attendance.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="icon">📊</div><h3>No attendance records yet</h3></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {attendance.map(a => {
            const pct = parseFloat(a.percentage);
            const isLow = pct < 75;
            return (
              <div key={a.subject?._id} className="card" style={{ borderLeft: `4px solid ${isLow ? '#e74c3c' : '#27ae60'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 700 }}>{a.subject?.name}</h3>
                      <span className="badge badge-blue">{a.subject?.code}</span>
                      {isLow && <span className="badge badge-red">⚠️ Low</span>}
                    </div>
                    <div style={{ display: 'flex', gap: 20, fontSize: 13, color: '#718096', marginBottom: 12 }}>
                      <span>Total: <strong style={{ color: '#1a1a2e' }}>{a.total}</strong></span>
                      <span>Present: <strong style={{ color: '#27ae60' }}>{a.present}</strong></span>
                      <span>Absent: <strong style={{ color: '#e74c3c' }}>{a.absent}</strong></span>
                      {a.late > 0 && <span>Late: <strong style={{ color: '#f39c12' }}>{a.late}</strong></span>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ flex: 1, height: 10, background: '#e2e8f0', borderRadius: 5, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: isLow ? '#e74c3c' : '#27ae60', borderRadius: 5, transition: 'width 0.6s' }} />
                      </div>
                      <span style={{ fontWeight: 800, fontSize: 16, color: isLow ? '#e74c3c' : '#27ae60', minWidth: 50 }}>{a.percentage}%</span>
                    </div>
                  </div>
                  {isLow && (
                    <div style={{ background: '#fde8e8', border: '1px solid #f5c6c6', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#c0392b', maxWidth: 200 }}>
                      Need <strong>{Math.ceil((0.75 * a.total - a.present) / 0.25)} more</strong> classes to reach 75%
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
