import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/student/Dashboard';
import LeaveRequest from './pages/student/LeaveRequest';
import TakeTest from './pages/student/TakeTest';
import RecoveryPlan from './pages/student/RecoveryPlan';
import FacultyDashboard from './pages/faculty/Dashboard';
import ReviewQueue from './pages/faculty/ReviewQueue';
import Analytics from './pages/faculty/Analytics';
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/UserManagement';
import SystemSettings from './pages/admin/SystemSettings';
import AuditLogs from './pages/admin/AuditLogs';

// Components
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />

        {/* Protected Routes */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          {/* Student Routes */}
          <Route path="dashboard" element={
            <ProtectedRoute requiredRole="student">
              <StudentDashboard />
            </ProtectedRoute>
          } />
          <Route path="leave/request" element={
            <ProtectedRoute requiredRole="student">
              <LeaveRequest />
            </ProtectedRoute>
          } />
          <Route path="test/:testId" element={
            <ProtectedRoute requiredRole="student">
              <TakeTest />
            </ProtectedRoute>
          } />
          <Route path="recovery-plan/:planId" element={
            <ProtectedRoute requiredRole="student">
              <RecoveryPlan />
            </ProtectedRoute>
          } />

          {/* Faculty Routes */}
          <Route path="faculty/dashboard" element={
            <ProtectedRoute requiredRole="faculty">
              <FacultyDashboard />
            </ProtectedRoute>
          } />
          <Route path="faculty/review" element={
            <ProtectedRoute requiredRole="faculty">
              <ReviewQueue />
            </ProtectedRoute>
          } />
          <Route path="faculty/analytics" element={
            <ProtectedRoute requiredRole="faculty">
              <Analytics />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="admin/dashboard" element={
            <ProtectedRoute requiredRole={['admin', 'superadmin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="admin/users" element={
            <ProtectedRoute requiredRole={['admin', 'superadmin']}>
              <UserManagement />
            </ProtectedRoute>
          } />
          <Route path="admin/settings" element={
            <ProtectedRoute requiredRole={['admin', 'superadmin']}>
              <SystemSettings />
            </ProtectedRoute>
          } />
          <Route path="admin/audit-logs" element={
            <ProtectedRoute requiredRole={['admin', 'superadmin']}>
              <AuditLogs />
            </ProtectedRoute>
          } />
        </Route>

        {/* Redirect */}
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Router>
  );
}

export default App;
