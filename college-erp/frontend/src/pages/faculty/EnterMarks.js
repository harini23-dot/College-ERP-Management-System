import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function EnterMarks() {
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedDept, setSelectedDept] = useState('CSE');
  const [selectedSem, setSelectedSem] = useState(1);
  const [academicYear, setAcademicYear] = useState('2024-25');
  const [marksData, setMarksData] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/subjects').then(r => setSubjects(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedDept && selectedSem) {
      api.get('/students', { params: { department: selectedDept, semester: selectedSem } })
        .then(r => {
          setStudents(r.data);
          const init = {};
          r.data.forEach(s => { init[s._id] = { internal: '', external: '' }; });
          setMarksData(init);
        }).catch(() => {});
    }
  }, [selectedDept, selectedSem]);

  const updateMark = (studentId, field, value) => {
    setMarksData(prev => ({ ...prev, [studentId]: { ...prev[studentId], [field]: value } }));
  };

  const submit = async () => {
    if (!selectedSubject) return toast.error('Please select a subject');
    setLoading(true);
    try {
      const marksList = students
        .filter(s => marksData[s._id]?.internal !== '')
        .map(s => ({
          studentId: s._id,
          internalMarks: Number(marksData[s._id]?.internal || 0),
          externalMarks: Number(marksData[s._id]?.external || 0)
        }));
      await api.post('/marks/bulk', { marksList, subjectId: selectedSubject, semester: selectedSem, academicYear });
      toast.success(`Marks saved for ${marksList.length} students!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save marks');
    } finally { setLoading(false); }
  };

  const selectedSubjectData = subjects.find(s => s._id === selectedSubject);

  return (
    <div>
      <div className="page-header">
        <div><h1>Enter Marks</h1><p>Enter internal and external marks for students</p></div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 120 }}>
            <label>Department</label>
            <select value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
              {['CSE','ECE','MECH','CIVIL','IT','MBA'].map(d => <option key={d}>{d}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 100 }}>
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
          <div className="form-group" style={{ margin: 0, flex: 1, minWidth: 100 }}>
            <label>Academic Year</label>
            <input value={academicYear} onChange={e => setAcademicYear(e.target.value)} />
          </div>
        </div>
        {selectedSubjectData && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: '#f0f2f5', borderRadius: 8, fontSize: 13, display: 'flex', gap: 16 }}>
            <span>📚 <strong>{selectedSubjectData.name}</strong></span>
            <span>Internal Max: <strong>{selectedSubjectData.maxInternal}</strong></span>
            <span>External Max: <strong>{selectedSubjectData.maxExternal}</strong></span>
          </div>
        )}
      </div>

      {students.length > 0 ? (
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 16, fontWeight: 700 }}>Enter Marks — {students.length} Students</h3>
            <button className="btn btn-primary" onClick={submit} disabled={loading || !selectedSubject}>
              {loading ? 'Saving...' : '💾 Save All Marks'}
            </button>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Student Name</th>
                  <th>Reg. Number</th>
                  <th>Internal ({selectedSubjectData?.maxInternal || 40})</th>
                  <th>External ({selectedSubjectData?.maxExternal || 60})</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => {
                  const internal = Number(marksData[s._id]?.internal || 0);
                  const external = Number(marksData[s._id]?.external || 0);
                  const total = internal + external;
                  return (
                    <tr key={s._id}>
                      <td style={{ color: '#718096', fontSize: 13 }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{s.user?.name}</td>
                      <td style={{ fontSize: 13, color: '#718096' }}>{s.regNumber}</td>
                      <td>
                        <input type="number" min="0" max={selectedSubjectData?.maxInternal || 40}
                          value={marksData[s._id]?.internal || ''}
                          onChange={e => updateMark(s._id, 'internal', e.target.value)}
                          style={{ width: 80, padding: '6px 10px', border: '2px solid #e2e8f0', borderRadius: 6, fontSize: 14, textAlign: 'center' }} />
                      </td>
                      <td>
                        <input type="number" min="0" max={selectedSubjectData?.maxExternal || 60}
                          value={marksData[s._id]?.external || ''}
                          onChange={e => updateMark(s._id, 'external', e.target.value)}
                          style={{ width: 80, padding: '6px 10px', border: '2px solid #e2e8f0', borderRadius: 6, fontSize: 14, textAlign: 'center' }} />
                      </td>
                      <td style={{ fontWeight: 700, color: total >= 50 ? '#27ae60' : total > 0 ? '#e74c3c' : '#718096' }}>
                        {total > 0 ? total : '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card"><div className="empty-state"><div className="icon">📝</div><h3>Select department and semester to load students</h3></div></div>
      )}
    </div>
  );
}
