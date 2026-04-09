import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function PublishResults() {
  const [subjects, setSubjects] = useState([]);
  const [marks, setMarks] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [semester, setSemester] = useState(1);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/subjects').then(r => setSubjects(r.data)).catch(() => {});
  }, []);

  const loadMarks = async () => {
    if (!selectedSubject) return;
    setLoading(true);
    try {
      const res = await api.get(`/marks/subject/${selectedSubject}`, { params: { semester } });
      setMarks(res.data);
    } catch { toast.error('Failed to load marks'); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (selectedSubject) loadMarks(); }, [selectedSubject, semester]);

  const publish = async () => {
    if (!selectedSubject) return;
    try {
      await api.put('/marks/publish', { subjectId: selectedSubject, semester });
      toast.success('Results published successfully!');
      loadMarks();
    } catch { toast.error('Failed to publish'); }
  };

  const gradeColor = g => ({ S: '#27ae60', A: '#3498db', B: '#9b59b6', C: '#f39c12', D: '#e67e22', F: '#e74c3c' }[g] || '#718096');

  return (
    <div>
      <div className="page-header">
        <div><h1>Publish Results</h1><p>Review and publish exam results</p></div>
        {marks.length > 0 && (
          <button className="btn btn-success" onClick={publish}>📢 Publish All Results</button>
        )}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ flex: 2, minWidth: 200 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#718096', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>Subject</label>
            <select style={{ width: '100%', padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14 }}
              value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
              <option value="">-- Select Subject --</option>
              {subjects.map(s => <option key={s._id} value={s._id}>{s.name} ({s.code})</option>)}
            </select>
          </div>
          <div style={{ flex: 1, minWidth: 120 }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: '#718096', textTransform: 'uppercase', marginBottom: 6, display: 'block' }}>Semester</label>
            <select style={{ width: '100%', padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14 }}
              value={semester} onChange={e => setSemester(Number(e.target.value))}>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
            </select>
          </div>
        </div>
      </div>

      {loading ? <div className="loading"><div className="spinner" /></div> :
        marks.length === 0 ? (
          <div className="card"><div className="empty-state"><div className="icon">📝</div><h3>No marks found</h3><p>Select a subject to view marks</p></div></div>
        ) : (
          <>
            <div className="grid-4" style={{ marginBottom: 20 }}>
              {[
                { label: 'Total Students', value: marks.length, color: '#3498db' },
                { label: 'Passed', value: marks.filter(m => m.grade !== 'F').length, color: '#27ae60' },
                { label: 'Failed', value: marks.filter(m => m.grade === 'F').length, color: '#e74c3c' },
                { label: 'Published', value: marks.filter(m => m.isPublished).length, color: '#9b59b6' },
              ].map(s => (
                <div key={s.label} className="card" style={{ textAlign: 'center', borderTop: `3px solid ${s.color}` }}>
                  <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 12, color: '#718096', fontWeight: 600, marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>
            <div className="card">
              <table>
                <thead><tr><th>Student</th><th>Reg. No.</th><th>Internal</th><th>External</th><th>Total</th><th>Grade</th><th>Grade Points</th><th>Status</th></tr></thead>
                <tbody>
                  {marks.map(m => (
                    <tr key={m._id}>
                      <td style={{ fontWeight: 600 }}>{m.student?.user?.name}</td>
                      <td style={{ fontSize: 13, color: '#718096' }}>{m.student?.regNumber}</td>
                      <td>{m.internalMarks}</td>
                      <td>{m.externalMarks}</td>
                      <td style={{ fontWeight: 700 }}>{m.totalMarks}</td>
                      <td><span style={{ background: gradeColor(m.grade) + '20', color: gradeColor(m.grade), padding: '3px 12px', borderRadius: 20, fontWeight: 700, fontSize: 14 }}>{m.grade}</span></td>
                      <td>{m.gradePoint}</td>
                      <td><span className={`badge ${m.isPublished ? 'badge-green' : 'badge-orange'}`}>{m.isPublished ? 'Published' : 'Pending'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
    </div>
  );
}
