import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../../utils/api';

const StatCard = ({ icon, label, value, color, sub }) => (
  <div className="card" style={{ borderTop: `4px solid ${color}` }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <div>
        <p style={{ fontSize: 13, color: '#718096', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</p>
        <h2 style={{ fontSize: 32, fontWeight: 800, color: '#1a1a2e', margin: '6px 0 4px' }}>{value}</h2>
        {sub && <p style={{ fontSize: 12, color: '#718096' }}>{sub}</p>}
      </div>
      <div style={{ fontSize: 36, opacity: 0.8 }}>{icon}</div>
    </div>
  </div>
);

const COLORS = ['#1e3a5f', '#27ae60', '#e74c3c', '#f39c12', '#3498db'];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ students: 0, faculty: 0, subjects: 0, fees: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [studRes, facRes, subRes, feeRes] = await Promise.all([
          api.get('/students'),
          api.get('/faculty'),
          api.get('/subjects'),
          api.get('/fees')
        ]);
        setStats({
          students: studRes.data.length,
          faculty: facRes.data.length,
          subjects: subRes.data.length,
          fees: feeRes.data
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const feeData = [
    { name: 'Paid', value: stats.fees.filter(f => f.status === 'Paid').length },
    { name: 'Partial', value: stats.fees.filter(f => f.status === 'Partial').length },
    { name: 'Unpaid', value: stats.fees.filter(f => f.status === 'Unpaid').length },
  ];

  const deptData = [
    { dept: 'CSE', students: 120 },
    { dept: 'ECE', students: 98 },
    { dept: 'MECH', students: 85 },
    { dept: 'CIVIL', students: 70 },
    { dept: 'IT', students: 110 },
  ];

  if (loading) return <div className="loading"><div><div className="spinner" /><p>Loading dashboard...</p></div></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Overview of all college activities</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <span className="badge badge-blue">Academic Year: 2024-25</span>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 24 }}>
        <StatCard icon="🎓" label="Total Students" value={stats.students} color="#3498db" sub="Enrolled this semester" />
        <StatCard icon="👩‍🏫" label="Total Faculty" value={stats.faculty} color="#27ae60" sub="Active members" />
        <StatCard icon="📚" label="Subjects" value={stats.subjects} color="#f39c12" sub="Across all departments" />
        <StatCard icon="💰" label="Fee Collection" value={`₹${(stats.fees.reduce((a, f) => a + (f.paidAmount || 0), 0) / 1000).toFixed(0)}K`} color="#e74c3c" sub="This semester" />
      </div>

      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: '#1a1a2e' }}>Students by Department</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={deptData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f2f5" />
              <XAxis dataKey="dept" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="students" fill="#1e3a5f" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, color: '#1a1a2e' }}>Fee Status Overview</h3>
          {feeData.some(d => d.value > 0) ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={feeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                  {feeData.map((_, i) => <Cell key={i} fill={['#27ae60', '#f39c12', '#e74c3c'][i]} />)}
                </Pie>
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state"><div className="icon">📊</div><p>No fee data yet</p></div>
          )}
        </div>
      </div>

      <div className="card">
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Quick Actions</h3>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {[
            { label: '+ Add Student', href: '/admin/students', color: '#3498db' },
            { label: '+ Add Faculty', href: '/admin/faculty', color: '#27ae60' },
            { label: '+ Add Subject', href: '/admin/subjects', color: '#f39c12' },
            { label: '📅 Manage Timetable', href: '/admin/timetable', color: '#9b59b6' },
            { label: '💰 Manage Fees', href: '/admin/fees', color: '#e74c3c' },
            { label: '📖 Library', href: '/admin/library', color: '#1abc9c' },
          ].map(q => (
            <a key={q.label} href={q.href} style={{ padding: '10px 18px', background: q.color + '15', color: q.color, borderRadius: 8, fontSize: 14, fontWeight: 600, border: `1px solid ${q.color}30`, textDecoration: 'none' }}>
              {q.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
