import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Layout from './components/common/Layout';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageStudents from './pages/admin/ManageStudents';
import ManageFaculty from './pages/admin/ManageFaculty';
import ManageSubjects from './pages/admin/ManageSubjects';
import ManageTimetable from './pages/admin/ManageTimetable';
import ManageFees from './pages/admin/ManageFees';
import ManageLibrary from './pages/admin/ManageLibrary';
import PublishResults from './pages/admin/PublishResults';

// Faculty pages
import FacultyDashboard from './pages/faculty/Dashboard';
import MarkAttendance from './pages/faculty/MarkAttendance';
import EnterMarks from './pages/faculty/EnterMarks';
import AttendanceReports from './pages/faculty/AttendanceReports';

// Student pages
import StudentDashboard from './pages/student/Dashboard';
import MyAttendance from './pages/student/MyAttendance';
import MyMarks from './pages/student/MyMarks';
import MyTimetable from './pages/student/MyTimetable';
import MyFees from './pages/student/MyFees';

const PrivateRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading"><div className="spinner"/></div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/unauthorized" />;
  return children;
};

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
      <Route path="/unauthorized" element={<div style={{padding:40,textAlign:'center'}}><h2>403 - Not Authorized</h2></div>} />

      <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
        {/* Admin Routes */}
        <Route index element={
          user?.role === 'admin' ? <AdminDashboard /> :
          user?.role === 'faculty' ? <FacultyDashboard /> :
          <StudentDashboard />
        } />
        <Route path="admin/students" element={<PrivateRoute roles={['admin']}><ManageStudents /></PrivateRoute>} />
        <Route path="admin/faculty" element={<PrivateRoute roles={['admin']}><ManageFaculty /></PrivateRoute>} />
        <Route path="admin/subjects" element={<PrivateRoute roles={['admin']}><ManageSubjects /></PrivateRoute>} />
        <Route path="admin/timetable" element={<PrivateRoute roles={['admin']}><ManageTimetable /></PrivateRoute>} />
        <Route path="admin/fees" element={<PrivateRoute roles={['admin']}><ManageFees /></PrivateRoute>} />
        <Route path="admin/library" element={<PrivateRoute roles={['admin']}><ManageLibrary /></PrivateRoute>} />
        <Route path="admin/results" element={<PrivateRoute roles={['admin']}><PublishResults /></PrivateRoute>} />

        {/* Faculty Routes */}
        <Route path="faculty/attendance" element={<PrivateRoute roles={['faculty','admin']}><MarkAttendance /></PrivateRoute>} />
        <Route path="faculty/marks" element={<PrivateRoute roles={['faculty','admin']}><EnterMarks /></PrivateRoute>} />
        <Route path="faculty/reports" element={<PrivateRoute roles={['faculty','admin']}><AttendanceReports /></PrivateRoute>} />

        {/* Student Routes */}
        <Route path="student/attendance" element={<PrivateRoute roles={['student']}><MyAttendance /></PrivateRoute>} />
        <Route path="student/marks" element={<PrivateRoute roles={['student']}><MyMarks /></PrivateRoute>} />
        <Route path="student/timetable" element={<PrivateRoute roles={['student']}><MyTimetable /></PrivateRoute>} />
        <Route path="student/fees" element={<PrivateRoute roles={['student']}><MyFees /></PrivateRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
