import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function MarkAttendance() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDept, setSelectedDept] = useState('CSE');
  const [selectedSem, setSelectedSem] = useState(1);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api.get('/subjects').then(r => setSubjects(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedDept && selectedSem) {
      api.get('/students', { params: { department: selectedDept, semester: selectedSem } })
        .then(r => {
          setStudents(r.data);
          const init = {};
          r.data.forEach(s => { init[s._id] = 'Present'; });
          setAttendance(init);
          setSubmitted(false);
        }).catch(() => {});
    }
  }, [selectedDept, selectedSem]);

  const toggleStatus = (id) => {
    setAttendance(prev => ({
      ...prev,
      [id]: prev[id] === 'Present' ? 'Absent' : prev[id] === 'Absent' ? 'Late' : 'Present'
    }));
  };

  const markAll = (status) => {
    const updated = {};
    students.forEach(s => { updated[s._id] = status; });
    setAttendance(updated);
  };

  const submit = async () => {
    if (!selectedSubject) return toast.error('Please select a subject');
    if (students.length === 0) return toast.error('No students found');
    setLoading(true);
    try {
      const attendanceList = students.map(s => ({ studentId: s._id, status: attendance[s._id] || 'Absent' }));
      await api.post('/attendance/mark', { subjectId: selectedSubject, date, attendanceList, semester: selectedSem });
      toast.success(`Attendance marked for ${students.length} students!`);
      setSubmitted(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark attendance');
    } finally { setLoading(false); }
  };

  const presentCount = Object.values(attendance).filter(v => v === 'Present').length;
  const absentCount = Object.values(attendance).filter(v => v === 'Absent').length;
  const lateCount = Object.values(attendance).filter(v => v === 'Late').length;

  const statusColor = { Present: '#27ae60', Absent: '#e74c3c', Late: '#f39c12' };
  const statusBg = { Present: '#d4edda', Absent: '#fde8e8', Late: '#fef3e2' };

  return (
    <div>
      <div className="page-header">
        <div><h1>Mark Attendance</h1><p>Daily attendance for {new Date(date).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p></div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 150 }}>
            <label>Department</label>
            <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
              {['CSE','ECE','MECH','CIVIL','IT','MBA'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 120 }}>
            <label>Semester</label>
            <select value={selectedSem} onChange={e => setSelectedSem(Number(e.target.value))}>
              {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0, flex: 2, minWidth: 200 }}>
            <label>Subject</label>
            <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)}>
              <option value="">-- Select Subject --</option>
              {subjects.filter(s => s.department === selectedDept && s.semester === selectedSem).map(s => (
                <option key={s._id} value={s._id}>{s.name} ({s.code})</option>
              ))}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 140 }}>
            <label>Date</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
        </div>
      </div>

      {students.length > 0 && (
        <>
          <div className="grid-3" style={{ marginBottom: 16 }}>
            {[
              { label: 'Present', count: presentCount, color: '#27ae60' },
              { label: 'Absent', count: absentCount, color: '#e74c3c' },
              { label: 'Late', count: lateCount, color: '#f39c12' },
            ].map(s => (
              <div key={s.label} className="card" style={{ textAlign: 'center', padding: '16px', borderTop: `3px solid ${s.color}` }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: s.color }}>{s.count}</div>
                <div style={{ fontSize: 13, color: '#718096', fontWeight: 600 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 8 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700 }}>Students ({students.length})</h3>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-success" style={{ padding: '6px 14px', fontSize: 13 }} onClick={() => markAll('Present')}>✅ All Present</button>
                <button className="btn btn-danger" style={{ padding: '6px 14px', fontSize: 13 }} onClick={() => markAll('Absent')}>❌ All Absent</button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
              {students.map(s => {
                const status = attendance[s._id] || 'Present';
                return (
                  <div key={s._id} onClick={() => toggleStatus(s._id)}
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: statusBg[status], border: `2px solid ${statusColor[status]}40`, borderRadius: 10, cursor: 'pointer', transition: 'all 0.15s', userSelect: 'none' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{s.user?.name}</div>
                      <div style={{ fontSize: 12, color: '#718096' }}>{s.regNumber}</div>
                    </div>
                    <span style={{ background: statusColor[status], color: 'white', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700 }}>{status}</span>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: 20, display: 'flex', justifyContent: 'flex-end' }}>
              <button className="btn btn-primary" style={{ padding: '12px 28px', fontSize: 15 }} onClick={submit} disabled={loading || submitted}>
                {loading ? 'Saving...' : submitted ? '✅ Saved!' : '💾 Submit Attendance'}
              </button>
            </div>
          </div>
        </>
      )}

      {students.length === 0 && selectedDept && (
        <div className="card"><div className="empty-state"><div className="icon">👨‍🎓</div><h3>No students found</h3><p>Try a different department or semester</p></div></div>
      )}
    </div>
  );
}
