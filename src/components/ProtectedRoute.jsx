import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAttendance } from '../context/AttendanceContext';

export default function ProtectedRoute({ children, allowedRole }) {
  const { isAuthenticated, user } = useAttendance();

  if (!isAuthenticated) {
    // Redirect to login page
    return <Navigate to={`/login?role=${allowedRole}`} replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    // Unauthorized: Redirect back to home/portal selector
    return <Navigate to="/" replace />;
  }

  return children;
}
