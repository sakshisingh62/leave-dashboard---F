import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Toaster } from 'react-hot-toast';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/student/Dashboard.simple';
import TeacherDashboard from './pages/teacher/Dashboard.simple';
import TestTakingPage from './pages/TestTakingPage';
import AttendanceManagement from './pages/AttendanceManagement';

// Components
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <ThemeProvider>
      <Toaster position="top-right" />
      <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          {/* Public routes */}
          <Route path="/login" element={!user ? <Login /> : <Navigate to={user.role === 'student' ? '/student' : '/teacher'} />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to={user.role === 'student' ? '/student' : '/teacher'} />} />

          {/* Protected routes */}
          <Route 
            path="/student" 
            element={user && user.role === 'student' ? <StudentDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/student/test/:testId" 
            element={user && user.role === 'student' ? <TestTakingPage /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/teacher" 
            element={user && user.role === 'teacher' ? <TeacherDashboard /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/teacher/attendance" 
            element={user && user.role === 'teacher' ? <AttendanceManagement /> : <Navigate to="/login" />} 
          />

          {/* Default redirect */}
          <Route 
            path="/" 
            element={
              user ? 
                <Navigate to={user.role === 'student' ? '/student' : '/teacher'} /> : 
                <Navigate to="/login" />
            } 
          />

          {/* Catch all */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
