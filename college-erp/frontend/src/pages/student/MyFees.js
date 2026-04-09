import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function MyFees() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const meRes = await api.get('/auth/me');
        const p = meRes.data.profile;
        setProfile(p);
        if (p?._id) {
          const res = await api.get(`/fees/student/${p._id}`);
          setFees(res.data);
        }
      } catch { toast.error('Failed to load fee data'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const totalAmount = fees.reduce((a, f) => a + (f.totalAmount || 0), 0);
  const totalPaid = fees.reduce((a, f) => a + (f.paidAmount || 0), 0);
  const totalDue = fees.reduce((a, f) => a + (f.dueAmount || 0), 0);

  const statusColor = { Paid: '#27ae60', Partial: '#f39c12', Unpaid: '#e74c3c' };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div>
      <div className="page-header">
        <div><h1>My Fee Status</h1><p>Fee payment history and pending dues</p></div>
      </div>

      <div className="grid-3" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Fees', value: `₹${totalAmount.toLocaleString()}`, color: '#3498db', icon: '📋' },
          { label: 'Amount Paid', value: `₹${totalPaid.toLocaleString()}`, color: '#27ae60', icon: '✅' },
          { label: 'Amount Due', value: `₹${totalDue.toLocaleString()}`, color: totalDue > 0 ? '#e74c3c' : '#27ae60', icon: totalDue > 0 ? '⏳' : '🎉' },
        ].map(s => (
          <div key={s.label} className="card" style={{ textAlign: 'center', borderTop: `3px solid ${s.color}` }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>{s.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: s.color }}>{s.value}</div>
            <div style={{ fontSize: 12, color: '#718096', fontWeight: 600, marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {fees.length === 0 ? (
        <div className="card"><div className="empty-state"><div className="icon">💰</div><h3>No fee records found</h3></div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {fees.map(f => (
            <div key={f._id} className="card" style={{ borderLeft: `4px solid ${statusColor[f.status]}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 700 }}>AY {f.academicYear} — Semester {f.semester}</h3>
                  <p style={{ fontSize: 13, color: '#718096', marginTop: 3 }}>
                    {f.dueDate ? `Due: ${new Date(f.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'No due date set'}
                  </p>
                </div>
                <div style={{ display: 'flex', align: 'center', gap: 12 }}>
                  <span style={{ background: statusColor[f.status] + '20', color: statusColor[f.status], padding: '6px 16px', borderRadius: 20, fontWeight: 700, fontSize: 14 }}>{f.status}</span>
                </div>
              </div>

              <div className="grid-4" style={{ marginBottom: 16 }}>
                {[
                  { label: 'Tuition Fee', amount: f.tuitionFee },
                  { label: 'Hostel Fee', amount: f.hostelFee },
                  { label: 'Exam Fee', amount: f.examFee },
                  { label: 'Other Fee', amount: f.otherFee },
                ].map(item => (
                  <div key={item.label} style={{ background: '#f7fafc', borderRadius: 8, padding: '10px 14px', textAlign: 'center' }}>
                    <div style={{ fontSize: 16, fontWeight: 700, color: '#1a1a2e' }}>₹{item.amount?.toLocaleString()}</div>
                    <div style={{ fontSize: 11, color: '#718096', marginTop: 2 }}>{item.label}</div>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12, display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ fontSize: 14 }}>Total: <strong>₹{f.totalAmount?.toLocaleString()}</strong></div>
                <div style={{ fontSize: 14 }}>Paid: <strong style={{ color: '#27ae60' }}>₹{f.paidAmount?.toLocaleString()}</strong></div>
                <div style={{ fontSize: 14 }}>Due: <strong style={{ color: f.dueAmount > 0 ? '#e74c3c' : '#27ae60' }}>₹{f.dueAmount?.toLocaleString()}</strong></div>
                {f.transactionId && <div style={{ fontSize: 13, color: '#718096' }}>TxnID: {f.transactionId}</div>}
              </div>

              {f.status !== 'Paid' && (
                <div style={{ marginTop: 12, background: '#fef3e2', border: '1px solid #f6d78a', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#b7770d' }}>
                  💡 Please visit the accounts office or pay online to clear your dues of <strong>₹{f.dueAmount?.toLocaleString()}</strong>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
