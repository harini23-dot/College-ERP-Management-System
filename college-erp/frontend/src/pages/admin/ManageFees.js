import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ManageFees() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [payModal, setPayModal] = useState(null);
  const [filterStatus, setFilterStatus] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [transId, setTransId] = useState('');
  const [form, setForm] = useState({ student: '', academicYear: '2024-25', semester: 1, tuitionFee: 50000, hostelFee: 0, examFee: 1000, otherFee: 500, dueDate: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = filterStatus ? { status: filterStatus } : {};
      const [feeRes, studRes] = await Promise.all([api.get('/fees', { params }), api.get('/students')]);
      setFees(feeRes.data);
      setStudents(studRes.data);
    } catch { toast.error('Failed to load fees'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, [filterStatus]);

  const submitFee = async e => {
    e.preventDefault();
    try { await api.post('/fees', form); toast.success('Fee record created!'); setShowModal(false); fetchData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const submitPayment = async () => {
    try {
      await api.put(`/fees/${payModal._id}/pay`, { paidAmount: Number(payAmount), transactionId: transId });
      toast.success('Payment recorded!'); setPayModal(null); fetchData();
    } catch { toast.error('Payment failed'); }
  };

  const statusBadge = s => ({ Paid: 'badge-green', Partial: 'badge-orange', Unpaid: 'badge-red' }[s] || 'badge-gray');
  const totalCollected = fees.reduce((a, f) => a + (f.paidAmount || 0), 0);
  const totalDue = fees.reduce((a, f) => a + (f.dueAmount || 0), 0);

  return (
    <div>
      <div className="page-header">
        <div><h1>Fee Management</h1><p>Track and manage student fees</p></div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Fee Record</button>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Collected', value: `₹${(totalCollected/1000).toFixed(1)}K`, color: '#27ae60', icon: '✅' },
          { label: 'Total Due', value: `₹${(totalDue/1000).toFixed(1)}K`, color: '#e74c3c', icon: '⏳' },
          { label: 'Total Records', value: fees.length, color: '#3498db', icon: '📋' }
        ].map(s => (
          <div key={s.label} className="card" style={{ borderLeft: `4px solid ${s.color}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: 13, color: '#718096', fontWeight: 600, textTransform: 'uppercase' }}>{s.label}</p>
                <h2 style={{ fontSize: 28, fontWeight: 800, color: s.color, marginTop: 4 }}>{s.value}</h2>
              </div>
              <span style={{ fontSize: 32 }}>{s.icon}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <select style={{ padding: '10px 14px', border: '2px solid #e2e8f0', borderRadius: 8, fontSize: 14 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="Paid">Paid</option><option value="Partial">Partial</option><option value="Unpaid">Unpaid</option>
        </select>
      </div>

      <div className="card">
        {loading ? <div className="loading"><div className="spinner" /></div> :
          fees.length === 0 ? <div className="empty-state"><div className="icon">💰</div><h3>No Fee Records</h3></div> :
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr><th>Student</th><th>Year / Sem</th><th>Total</th><th>Paid</th><th>Due</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                {fees.map(f => (
                  <tr key={f._id}>
                    <td><div style={{ fontWeight: 600 }}>{f.student?.user?.name}</div><div style={{ fontSize: 12, color: '#718096' }}>{f.student?.regNumber}</div></td>
                    <td>{f.academicYear} / Sem {f.semester}</td>
                    <td>₹{f.totalAmount?.toLocaleString()}</td>
                    <td style={{ color: '#27ae60', fontWeight: 600 }}>₹{f.paidAmount?.toLocaleString()}</td>
                    <td style={{ color: '#e74c3c', fontWeight: 600 }}>₹{f.dueAmount?.toLocaleString()}</td>
                    <td><span className={`badge ${statusBadge(f.status)}`}>{f.status}</span></td>
                    <td>
                      {f.status !== 'Paid' && (
                        <button className="btn btn-success" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => { setPayModal(f); setPayAmount(''); setTransId(''); }}>💳 Pay</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header"><h2>Add Fee Record</h2><button className="modal-close" onClick={() => setShowModal(false)}>✕</button></div>
            <form onSubmit={submitFee}>
              <div className="form-group"><label>Student</label>
                <select value={form.student} onChange={e => setForm({ ...form, student: e.target.value })} required>
                  <option value="">-- Select Student --</option>
                  {students.map(s => <option key={s._id} value={s._id}>{s.user?.name} — {s.regNumber}</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Academic Year</label><input value={form.academicYear} onChange={e => setForm({ ...form, academicYear: e.target.value })} /></div>
                <div className="form-group"><label>Semester</label>
                  <select value={form.semester} onChange={e => setForm({ ...form, semester: Number(e.target.value) })}>
                    {[1,2,3,4,5,6,7,8].map(s => <option key={s} value={s}>Sem {s}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Tuition Fee (₹)</label><input type="number" value={form.tuitionFee} onChange={e => setForm({ ...form, tuitionFee: Number(e.target.value) })} /></div>
                <div className="form-group"><label>Hostel Fee (₹)</label><input type="number" value={form.hostelFee} onChange={e => setForm({ ...form, hostelFee: Number(e.target.value) })} /></div>
              </div>
              <div className="grid-2">
                <div className="form-group"><label>Exam Fee (₹)</label><input type="number" value={form.examFee} onChange={e => setForm({ ...form, examFee: Number(e.target.value) })} /></div>
                <div className="form-group"><label>Other Fee (₹)</label><input type="number" value={form.otherFee} onChange={e => setForm({ ...form, otherFee: Number(e.target.value) })} /></div>
              </div>
              <div className="form-group"><label>Due Date</label><input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Record</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {payModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 380 }}>
            <div className="modal-header"><h2>Record Payment</h2><button className="modal-close" onClick={() => setPayModal(null)}>✕</button></div>
            <p style={{ marginBottom: 16, color: '#718096', fontSize: 14 }}>Due Amount: <strong style={{ color: '#e74c3c' }}>₹{payModal.dueAmount?.toLocaleString()}</strong></p>
            <div className="form-group"><label>Payment Amount (₹)</label><input type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)} placeholder="Enter amount" /></div>
            <div className="form-group"><label>Transaction ID</label><input value={transId} onChange={e => setTransId(e.target.value)} placeholder="Optional" /></div>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-outline" onClick={() => setPayModal(null)}>Cancel</button>
              <button className="btn btn-success" onClick={submitPayment}>✅ Confirm Payment</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
