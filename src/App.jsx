import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AttendanceProvider } from './context/AttendanceContext';

// Pages
import PortalSelector from './pages/PortalSelector';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';

// Admin Pages
import AdminLayout from './pages/Admin/AdminLayout';
import AdminDashboard from './pages/Admin/Dashboard';
import AdminEmployees from './pages/Admin/Employees';
import AdminAttendance from './pages/Admin/Attendance';
import AdminCheckInLogs from './pages/Admin/CheckInLogs';
import AdminCheckOutLogs from './pages/Admin/CheckOutLogs';
// import AdminReports from './pages/Admin/Reports';
import AdminHolidays from './pages/Admin/Holidays';
import AdminLeaveRequests from './pages/Admin/LeaveRequests';
import AdminSettings from './pages/Admin/Settings';

// Employee Pages
import EmployeeLayout from './pages/Employee/EmployeeLayout';
import EmployeeDashboard from './pages/Employee/Dashboard';
import EmployeeHistory from './pages/Employee/History';
import EmployeeLeaveRequests from './pages/Employee/LeaveRequests';
import EmployeeProfile from './pages/Employee/Profile';
import EmployeeSettings from './pages/Employee/Settings';

// Kiosk Page
import KioskPage from './pages/Kiosk/KioskPage';

function App() {
  return (
    <AttendanceProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<PortalSelector />} />
          <Route path="/login" element={<Login />} />
          
          {/* Admin Subroutes */}
          <Route path="/admin" element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="employees" element={<AdminEmployees />} />
            <Route path="attendance" element={<AdminAttendance />} />
            <Route path="checkin-logs" element={<AdminCheckInLogs />} />
            <Route path="checkout-logs" element={<AdminCheckOutLogs />} />
            {/* <Route path="reports" element={<AdminReports />} /> */}
            <Route path="holidays" element={<AdminHolidays />} />
            <Route path="leaves" element={<AdminLeaveRequests />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>

          {/* Employee Subroutes */}
          <Route path="/employee" element={
            <ProtectedRoute allowedRole="EMPLOYEE">
              <EmployeeLayout />
            </ProtectedRoute>
          }>
            <Route index element={<EmployeeDashboard />} />
            <Route path="history" element={<EmployeeHistory />} />
            <Route path="leaves" element={<EmployeeLeaveRequests />} />
            <Route path="profile" element={<EmployeeProfile />} />
            <Route path="settings" element={<EmployeeSettings />} />
          </Route>

          {/* Biometric Kiosk */}
          <Route path="/kiosk" element={<KioskPage />} />
        </Routes>
      </HashRouter>
    </AttendanceProvider>
  );
}

export default App;
