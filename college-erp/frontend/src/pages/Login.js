import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '', role: 'student' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Login successful!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = (role) => {
    const demos = {
      admin: { email: 'admin@college.edu', password: 'admin123' },
      faculty: { email: 'faculty@college.edu', password: 'faculty123' },
      student: { email: 'student@college.edu', password: 'student123' }
    };
    setForm({ ...demos[role], role });
  };

  return (
    <div style={styles.page}>
      <div style={styles.left}>
        <div style={styles.brand}>
          <div style={styles.logo}>🎓</div>
          <h1 style={styles.brandName}>CollegeERP</h1>
          <p style={styles.tagline}>Unified Academic Management Platform</p>
        </div>
        <div style={styles.features}>
          {['Student & Faculty Management', 'Attendance Tracking', 'Marks & Grades', 'Fee Management', 'Library System', 'Timetable'].map(f => (
            <div key={f} style={styles.featureItem}>
              <span style={styles.checkIcon}>✓</span> {f}
            </div>
          ))}
        </div>
      </div>

      <div style={styles.right}>
        <div style={styles.formCard}>
          <h2 style={styles.formTitle}>Welcome Back</h2>
          <p style={styles.formSubtitle}>Sign in to your account</p>

          {/* Demo Buttons */}
          <div style={styles.demoSection}>
            <p style={styles.demoLabel}>Quick Demo Access:</p>
            <div style={styles.demoButtons}>
              {['admin', 'faculty', 'student'].map(r => (
                <button key={r} style={styles.demoBtn} onClick={() => demoLogin(r)}>
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={submit}>
            <div className="form-group">
              <label>Email Address</label>
              <input name="email" type="email" value={form.email} onChange={handle} placeholder="you@college.edu" required />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input name="password" type="password" value={form.password} onChange={handle} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '13px', fontSize: '15px', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
              {loading ? 'Signing in...' : '→  Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  page: { display: 'flex', minHeight: '100vh', fontFamily: 'Inter, sans-serif' },
  left: { flex: 1, background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5986 50%, #1a6b8a 100%)', padding: '60px 50px', display: 'flex', flexDirection: 'column', justifyContent: 'center', color: 'white' },
  brand: { marginBottom: 50 },
  logo: { fontSize: 56, marginBottom: 16 },
  brandName: { fontSize: 38, fontWeight: 800, letterSpacing: '-1px', marginBottom: 8 },
  tagline: { fontSize: 16, opacity: 0.75 },
  features: { display: 'flex', flexDirection: 'column', gap: 14 },
  featureItem: { display: 'flex', alignItems: 'center', gap: 12, fontSize: 15, opacity: 0.9 },
  checkIcon: { background: 'rgba(255,255,255,0.2)', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, flexShrink: 0 },
  right: { width: 480, background: '#f0f2f5', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 },
  formCard: { background: 'white', borderRadius: 16, padding: 40, width: '100%', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' },
  formTitle: { fontSize: 28, fontWeight: 800, color: '#1a1a2e', marginBottom: 4 },
  formSubtitle: { fontSize: 14, color: '#718096', marginBottom: 28 },
  demoSection: { background: '#f7fafc', borderRadius: 10, padding: '14px 16px', marginBottom: 24, border: '1px solid #e2e8f0' },
  demoLabel: { fontSize: 12, color: '#718096', fontWeight: 600, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' },
  demoButtons: { display: 'flex', gap: 8 },
  demoBtn: { flex: 1, padding: '8px 0', background: '#1e3a5f', color: 'white', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }
};
