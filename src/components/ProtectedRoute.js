import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requiredRole }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (requiredRole) {
    const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
    if (!roles.includes(user.role)) {
      // Redirect to appropriate dashboard based on user role
      const redirectMap = {
        student: '/dashboard',
        faculty: '/faculty/dashboard',
        admin: '/admin/dashboard',
        superadmin: '/admin/dashboard'
      };
      return <Navigate to={redirectMap[user.role] || '/dashboard'} />;
    }
  }

  return children;
};

export default ProtectedRoute;
