import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = {
  admin: [
    { path: '/', label: 'Dashboard', icon: '📊', exact: true },
    { path: '/admin/students', label: 'Students', icon: '🎓' },
    { path: '/admin/faculty', label: 'Faculty', icon: '👩‍🏫' },
    { path: '/admin/subjects', label: 'Subjects', icon: '📚' },
    { path: '/admin/timetable', label: 'Timetable', icon: '📅' },
    { path: '/admin/fees', label: 'Fees', icon: '💰' },
    { path: '/admin/library', label: 'Library', icon: '📖' },
    { path: '/admin/results', label: 'Publish Results', icon: '📝' },
  ],
  faculty: [
    { path: '/', label: 'Dashboard', icon: '📊', exact: true },
    { path: '/faculty/attendance', label: 'Mark Attendance', icon: '✅' },
    { path: '/faculty/marks', label: 'Enter Marks', icon: '📝' },
    { path: '/faculty/reports', label: 'Reports', icon: '📈' },
  ],
  student: [
    { path: '/', label: 'Dashboard', icon: '📊', exact: true },
    { path: '/student/attendance', label: 'My Attendance', icon: '✅' },
    { path: '/student/marks', label: 'My Marks', icon: '📝' },
    { path: '/student/timetable', label: 'Timetable', icon: '📅' },
    { path: '/student/fees', label: 'My Fees', icon: '💰' },
  ]
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const items = navItems[user?.role] || [];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleColor = { admin: '#e74c3c', faculty: '#27ae60', student: '#3498db' };
  const roleLabel = { admin: 'Administrator', faculty: 'Faculty', student: 'Student' };

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <aside style={{ ...styles.sidebar, width: collapsed ? 72 : 260 }}>
        <div style={styles.sidebarHeader}>
          {!collapsed && (
            <div style={styles.brand}>
              <span style={styles.brandIcon}>🎓</span>
              <span style={styles.brandText}>CollegeERP</span>
            </div>
          )}
          <button style={styles.collapseBtn} onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? '→' : '←'}
          </button>
        </div>

        {!collapsed && (
          <div style={styles.userCard}>
            <div style={{ ...styles.avatar, background: roleColor[user?.role] }}>
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div style={styles.userInfo}>
              <div style={styles.userName}>{user?.name}</div>
              <div style={{ ...styles.roleBadge, background: roleColor[user?.role] + '20', color: roleColor[user?.role] }}>
                {roleLabel[user?.role]}
              </div>
            </div>
          </div>
        )}

        <nav style={styles.nav}>
          {items.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              style={({ isActive }) => ({
                ...styles.navItem,
                background: isActive ? 'rgba(255,255,255,0.15)' : 'transparent',
                color: isActive ? 'white' : 'rgba(255,255,255,0.7)',
                borderLeft: isActive ? '3px solid white' : '3px solid transparent'
              })}
            >
              <span style={styles.navIcon}>{item.icon}</span>
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <button style={styles.logoutBtn} onClick={handleLogout}>
          <span>🚪</span>
          {!collapsed && <span>Logout</span>}
        </button>
      </aside>

      {/* Main Content */}
      <main style={styles.main}>
        <div style={styles.topbar}>
          <h2 style={styles.pageTitle}>
            {items.find(i => window.location.pathname === i.path)?.label || 'Dashboard'}
          </h2>
          <div style={styles.topRight}>
            <span style={styles.dateText}>{new Date().toLocaleDateString('en-IN', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
          </div>
        </div>
        <div style={styles.content}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

const styles = {
  container: { display: 'flex', minHeight: '100vh', background: '#f0f2f5' },
  sidebar: { background: 'linear-gradient(180deg, #1e3a5f 0%, #152d47 100%)', display: 'flex', flexDirection: 'column', transition: 'width 0.3s', flexShrink: 0, position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' },
  sidebarHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  brand: { display: 'flex', alignItems: 'center', gap: 10 },
  brandIcon: { fontSize: 24 },
  brandText: { color: 'white', fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' },
  collapseBtn: { background: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', width: 28, height: 28, borderRadius: 6, cursor: 'pointer', fontSize: 14, flexShrink: 0 },
  userCard: { display: 'flex', alignItems: 'center', gap: 12, padding: '16px', margin: '12px', background: 'rgba(255,255,255,0.08)', borderRadius: 10 },
  avatar: { width: 40, height: 40, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 16, flexShrink: 0 },
  userInfo: { overflow: 'hidden' },
  userName: { color: 'white', fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  roleBadge: { fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 12, display: 'inline-block', marginTop: 3 },
  nav: { flex: 1, padding: '8px 0', overflowY: 'auto' },
  navItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '11px 20px', fontSize: 14, fontWeight: 500, transition: 'all 0.2s', textDecoration: 'none' },
  navIcon: { fontSize: 18, flexShrink: 0, width: 24, textAlign: 'center' },
  logoutBtn: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 20px', background: 'rgba(231,76,60,0.15)', border: 'none', color: '#ff6b6b', cursor: 'pointer', fontSize: 14, fontWeight: 600, borderTop: '1px solid rgba(255,255,255,0.1)' },
  main: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'auto' },
  topbar: { background: 'white', padding: '16px 28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', position: 'sticky', top: 0, zIndex: 10 },
  pageTitle: { fontSize: 18, fontWeight: 700, color: '#1a1a2e' },
  topRight: { display: 'flex', alignItems: 'center', gap: 16 },
  dateText: { fontSize: 13, color: '#718096', fontWeight: 500 },
  content: { padding: '28px', flex: 1 }
};
