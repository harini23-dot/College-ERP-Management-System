import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function MyMarks() {
  const [data, setData] = useState({ marks: [], cgpa: 0, totalCredits: 0 });
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const meRes = await api.get('/auth/me');
        const p = meRes.data.profile;
        setProfile(p);
        if (p?._id) {
          const res = await api.get(`/marks/student/${p._id}`);
          setData(res.data);
        }
      } catch { toast.error('Failed to load marks'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const gradeColor = g => ({ S: '#27ae60', A: '#3498db', B: '#9b59b6', C: '#f39c12', D: '#e67e22', F: '#e74c3c' }[g] || '#718096');

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1>My Marks & Results</h1><p>Published grade card — Semester {profile?.semester}</p></div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#3498db' }}>{data.cgpa}</div>
          <div style={{ fontSize: 12, color: '#718096' }}>CGPA</div>
        </div>
      </div>

      {data.marks.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="icon">📝</div><h3>No published results yet</h3><p>Results will appear here once published by admin</p></div></div>
      ) : (
        <>
          <div className="grid-3" style={{ marginBottom: 24 }}>
            {[
              { label: 'CGPA', value: data.cgpa, color: '#3498db', icon: '🎯' },
              { label: 'Total Credits', value: data.totalCredits, color: '#9b59b6', icon: '📚' },
              { label: 'Subjects Passed', value: data.marks.filter(m => m.grade !== 'F').length, color: '#27ae60', icon: '✅' },
            ].map(s => (
              <div key={s.label} className="card" style={{ textAlign: 'center', borderTop: `3px solid ${s.color}` }}>
                <div style={{ fontSize: 36, marginBottom: 8 }}>{s.icon}</div>
                <div style={{ fontSize: 30, fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ fontSize: 13, color: '#718096', fontWeight: 600, marginTop: 4 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Grade Card</h3>
            <table>
              <thead>
                <tr><th>Subject</th><th>Code</th><th>Credits</th><th>Internal</th><th>External</th><th>Total</th><th>Grade</th><th>Grade Points</th></tr>
              </thead>
              <tbody>
                {data.marks.map(m => (
                  <tr key={m._id}>
                    <td style={{ fontWeight: 600 }}>{m.subject?.name}</td>
                    <td><span className="badge badge-blue">{m.subject?.code}</span></td>
                    <td>{m.subject?.credits}</td>
                    <td>{m.internalMarks}</td>
                    <td>{m.externalMarks}</td>
                    <td style={{ fontWeight: 700 }}>{m.totalMarks}</td>
                    <td>
                      <span style={{ background: gradeColor(m.grade) + '20', color: gradeColor(m.grade), padding: '4px 14px', borderRadius: 20, fontWeight: 800, fontSize: 16 }}>{m.grade}</span>
                    </td>
                    <td style={{ fontWeight: 700, color: '#1e3a5f' }}>{m.gradePoint}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ background: '#f0f4ff' }}>
                  <td colSpan={2} style={{ fontWeight: 700, padding: '12px 16px' }}>CGPA</td>
                  <td style={{ fontWeight: 700 }}>{data.totalCredits}</td>
                  <td colSpan={4}></td>
                  <td style={{ fontWeight: 800, fontSize: 18, color: '#1e3a5f', padding: '12px 16px' }}>{data.cgpa}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <div className="card" style={{ marginTop: 20 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Grade Scale Reference</h3>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {[['S', '90-100', '#27ae60'], ['A', '80-89', '#3498db'], ['B', '70-79', '#9b59b6'], ['C', '60-69', '#f39c12'], ['D', '50-59', '#e67e22'], ['F', 'Below 50', '#e74c3c']].map(([g, range, c]) => (
                <div key={g} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 14px', background: c + '15', borderRadius: 8, border: `1px solid ${c}30` }}>
                  <span style={{ fontWeight: 800, color: c, fontSize: 16 }}>{g}</span>
                  <span style={{ fontSize: 13, color: '#718096' }}>{range}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
