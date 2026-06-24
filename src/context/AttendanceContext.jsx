import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';

const AttendanceContext = createContext();

export const AttendanceProvider = ({ children }) => {
  const [employees, setEmployees] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [settings, setSettings] = useState({
    officeTiming: { startTime: '09:00', endTime: '17:00', gracePeriod: '15' },
    gpsRadius: '100',
    faceThreshold: '70',
    companyDetails: { name: 'AND Corp Ltd', address: '102 Tech Plaza, Innovation Way, Silicon Valley', email: 'admin@AND.com', phone: '+1 (800) 555-0100' }
  });
  const [holidays, setHolidays] = useState([]);

  // Authentication states
  const [token, setToken] = useState(() => localStorage.getItem('AND_access_token'));
  const [user, setUser] = useState(() => {
    const role = localStorage.getItem('AND_user_role');
    const username = localStorage.getItem('AND_username');
    return role && username ? { username: username.toUpperCase(), role } : null;
  });

  const [currentEmployeeId, setCurrentEmployeeId] = useState(() => {
    const username = localStorage.getItem('AND_username');
    const role = localStorage.getItem('AND_user_role');
    if (role === 'EMPLOYEE' && username) {
      return username.toUpperCase();
    }
    return 'EMP001';
  });

  const isAuthenticated = !!token;

  // Login handler
  const login = async (username, password) => {
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        body: { Username: username, Password: password }
      });

      localStorage.setItem('AND_access_token', data.access_token);
      localStorage.setItem('AND_user_role', data.role);
      localStorage.setItem('AND_username', data.username.toUpperCase());

      setToken(data.access_token);
      setUser({ username: data.username.toUpperCase(), role: data.role });

      // If employee logs in, set their ID as the active session profile
      if (data.role === 'EMPLOYEE') {
        setCurrentEmployeeId(data.username.toUpperCase());
      }

      return { success: true };
    } catch (e) {
      return { success: false, message: e.message };
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('AND_access_token');
    localStorage.removeItem('AND_user_role');
    localStorage.removeItem('AND_username');
    setToken(null);
    setUser(null);
    setEmployees([]);
    setAttendanceLogs([]);
    setLeaveRequests([]);
    setHolidays([]);
  };

  // Change password helper
  const changePassword = async (oldPassword, newPassword) => {
    await apiRequest('/auth/change-password', {
      method: 'POST',
      body: { OldPassword: oldPassword, NewPassword: newPassword }
    });
  };

  // Load app data from API
  const loadData = async () => {
    if (!token) return;
    try {
      // 1. Fetch settings (Admin only, otherwise fallback defaults)
      if (user?.role === 'ADMIN') {
        try {
          const dbSettings = await apiRequest('/settings');
          setSettings(prev => ({
            ...prev,
            gpsRadius: dbSettings.ALLOWED_RADIUS_METERS || '100',
            faceThreshold: dbSettings.FACE_MATCH_THRESHOLD ? String(Math.round(parseFloat(dbSettings.FACE_MATCH_THRESHOLD) * 100)) : '70',
            officeTiming: {
              startTime: dbSettings.OFFICE_START_TIME || '09:00',
              endTime: dbSettings.OFFICE_END_TIME || '17:00',
              gracePeriod: dbSettings.OFFICE_GRACE_PERIOD || '15'
            },
            companyDetails: {
              ...prev.companyDetails,
              name: dbSettings.COMPANY_NAME || 'AND Corp Ltd',
              email: dbSettings.COMPANY_EMAIL || 'admin@AND.com',
              address: dbSettings.COMPANY_ADDRESS || '102 Tech Plaza, Innovation Way, Silicon Valley'
            }
          }));
        } catch (err) { }
      }

      // 2. Fetch employees (Admin gets list, Employee gets self or similar)
      if (user?.role === 'ADMIN') {
        const empData = await apiRequest('/employees?size=100');
        // Map backend FaceImagePath to fully qualified static urls if needed
        const mappedEmps = empData.items.map(e => ({
          id: e.EmployeeId,
          name: e.FullName,
          email: e.Email,
          phone: e.Mobile,
          faceImage: e.FaceImagePath ? `${import.meta.env.VITE_UPLOADS_URL}/employee_faces/${e.FaceImagePath}` : '/default_avatar.png',
          status: e.IsActive ? 'Active' : 'Inactive',
          createdAt: e.CreatedAt
        }));
        setEmployees(mappedEmps);
      } else {
        // Fetch single employee details
        try {
          const e = await apiRequest(`/employees/${user.username}`);
          setEmployees([{
            id: e.EmployeeId,
            name: e.FullName,
            email: e.Email,
            phone: e.Mobile,
            faceImage: e.FaceImagePath ? `${import.meta.env.VITE_UPLOADS_URL}/employee_faces/${e.FaceImagePath}` : '/default_avatar.png',
            status: e.IsActive ? 'Active' : 'Inactive',
            createdAt: e.CreatedAt
          }]);
        } catch (err) { }
      }

      // 3. Fetch leaves
      const leaveEndpoint = user?.role === 'ADMIN' ? '/leaves/all' : `/leaves/my-leaves?employeeId=${user.username}`;
      const leavesData = await apiRequest(leaveEndpoint);
      setLeaveRequests(leavesData.map(l => ({
        requestId: l.LeaveId,
        employeeId: l.EmployeeId,
        employeeName: l.EmployeeName,
        leaveType: 'General Leave', // Flat/General Leave since backend schema has reason details
        startDate: l.FromDate,
        endDate: l.ToDate,
        reason: l.Reason,
        status: l.Status === 'APPROVED' ? 'Approved' : l.Status === 'REJECTED' ? 'Rejected' : 'Pending',
        dateSubmitted: l.CreatedAt.slice(0, 10)
      })));

      // 4. Fetch holidays
      const holidaysData = await apiRequest('/holidays');
      setHolidays(holidaysData.map(h => ({
        id: h.HolidayId,
        name: h.HolidayName,
        date: h.HolidayDate,
        type: 'Public'
      })));

      // 5. Fetch attendance logs (reports) for the current month dynamically
      const todayObj = new Date();
      const y = todayObj.getFullYear();
      const m = String(todayObj.getMonth() + 1).padStart(2, '0');
      const lastDay = new Date(y, todayObj.getMonth() + 1, 0).getDate();
      const startDate = `${y}-${m}-01`;
      const endDate = `${y}-${m}-${String(lastDay).padStart(2, '0')}`;

      if (user?.role === 'ADMIN') {
        const report = await apiRequest(`/attendance/report?start_date=${startDate}&end_date=${endDate}`);
        setAttendanceLogs(report.Records.map(r => ({
          logId: `${r.Date}-${r.EmployeeId}`,
          employeeId: r.EmployeeId,
          employeeName: r.FullName,
          date: r.Date,
          checkIn: r.CheckIn,
          checkOut: r.CheckOut,
          status: r.Status,
          verificationScore: r.VerificationScore,
          photoPath: r.PhotoPath ? `${import.meta.env.VITE_UPLOADS_URL}/attendance_photos/${r.PhotoPath}` : null
        })));
      } else {
        // For employee, we can pull wide range reports
        const report = await apiRequest(`/attendance/report?start_date=${startDate}&end_date=${endDate}`);
        const myLogs = report.Records
          .filter(r => r.EmployeeId.toUpperCase() === user.username.toUpperCase())
          .map(r => ({
            logId: `${r.Date}-${r.EmployeeId}`,
            employeeId: r.EmployeeId,
            employeeName: r.FullName,
            date: r.Date,
            checkIn: r.CheckIn,
            checkOut: r.CheckOut,
            status: r.Status,
            verificationScore: r.VerificationScore,
            photoPath: r.PhotoPath ? `${import.meta.env.VITE_UPLOADS_URL}/attendance_photos/${r.PhotoPath}` : null
          }));
        setAttendanceLogs(myLogs);
      }

    } catch (e) {
      console.error('Failed to load application data:', e);
    }
  };

  // Reload triggers when token changes
  useEffect(() => {
    loadData();
  }, [token]);

  // Operations
  const addEmployee = async (emp, photoFile) => {
    // 1. Create employee metadata
    const createdEmp = await apiRequest('/employees', {
      method: 'POST',
      body: {
        EmployeeId: emp.id.toUpperCase(),
        FullName: emp.name,
        Email: emp.email || null,
        Mobile: emp.phone || null,
        Password: emp.password
      }
    });

    // 2. Upload photo if provided
    if (photoFile) {
      const formData = new FormData();
      formData.append('EmployeeId', emp.id.toUpperCase());
      formData.append('Photo', photoFile, 'face.jpg');

      await apiRequest('/face/register', {
        method: 'POST',
        body: formData
      });
    }

    await loadData();
  };

  const updateEmployee = async (emp, photoFile) => {
    const payload = {
      FullName: emp.name,
      Email: emp.email || null,
      Mobile: emp.phone || null
    };

    if (emp.status === 'Active' || emp.status === 'Inactive') {
      payload.IsActive = emp.status === 'Active';
    }

    await apiRequest(`/employees/${emp.id}`, {
      method: 'PUT',
      body: payload
    });

    if (photoFile) {
      const formData = new FormData();
      formData.append('EmployeeId', emp.id.toUpperCase());
      formData.append('Photo', photoFile, 'face.jpg');

      await apiRequest('/face/register', {
        method: 'POST',
        body: formData
      });
    }

    await loadData();
  };

  const deleteEmployee = async (id) => {
    await apiRequest(`/employees/${id}`, {
      method: 'DELETE'
    });
    await loadData();
  };

  const addHoliday = async (hol) => {
    await apiRequest('/holidays', {
      method: 'POST',
      body: {
        HolidayName: hol.name,
        HolidayDate: hol.date
      }
    });
    await loadData();
  };

  const deleteHoliday = async (id) => {
    await apiRequest(`/holidays/${id}`, {
      method: 'DELETE'
    });
    await loadData();
  };

  // Check-In Log function
  const recordCheckIn = async (employeeId, selfieBlob, lat = null, lon = null) => {
    try {
      const formData = new FormData();
      formData.append('EmployeeId', employeeId.toUpperCase());
      if (lat !== null) formData.append('Latitude', lat);
      if (lon !== null) formData.append('Longitude', lon);
      formData.append('Selfie', selfieBlob, 'checkin.jpg');

      const data = await apiRequest('/attendance/checkin', {
        method: 'POST',
        body: formData
      });

      await loadData();
      return { success: true, message: `Check-in logged at ${new Date(data.CheckInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` };
    } catch (e) {
      return { success: false, message: e.message };
    }
  };

  // Check-Out Log function
  const recordCheckOut = async (employeeId, selfieBlob, lat = null, lon = null) => {
    try {
      const formData = new FormData();
      formData.append('EmployeeId', employeeId.toUpperCase());
      if (lat !== null) formData.append('Latitude', lat);
      if (lon !== null) formData.append('Longitude', lon);
      formData.append('Selfie', selfieBlob, 'checkout.jpg');

      const data = await apiRequest('/attendance/checkout', {
        method: 'POST',
        body: formData
      });

      await loadData();
      return { success: true, message: `Check-out logged at ${new Date(data.CheckOutTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.` };
    } catch (e) {
      return { success: false, message: e.message };
    }
  };

  const applyLeave = async (leave) => {
    await apiRequest('/leaves/apply', {
      method: 'POST',
      body: {
        EmployeeId: leave.employeeId.toUpperCase(),
        FromDate: leave.startDate,
        ToDate: leave.endDate,
        Reason: leave.reason
      }
    });
    await loadData();
  };

  const updateLeaveStatus = async (requestId, status) => {
    const endpoint = status === 'Approved' ? `/leaves/approve/${requestId}` : `/leaves/reject/${requestId}`;
    await apiRequest(endpoint, {
      method: 'PUT'
    });
    await loadData();
  };

  const updateSettings = async (updatedSettings) => {
    await apiRequest('/settings', {
      method: 'PUT',
      body: {
        OFFICE_LATITUDE: parseFloat(updatedSettings.officeLatitude || 0.0),
        OFFICE_LONGITUDE: parseFloat(updatedSettings.officeLongitude || 0.0),
        ALLOWED_RADIUS_METERS: parseFloat(updatedSettings.gpsRadius || 100.0),
        FACE_MATCH_THRESHOLD: parseFloat(updatedSettings.faceThreshold || 70.0) / 100.0,
        OFFICE_START_TIME: updatedSettings.officeTiming?.startTime || "09:00",
        OFFICE_END_TIME: updatedSettings.officeTiming?.endTime || "17:00",
        OFFICE_GRACE_PERIOD: String(updatedSettings.officeTiming?.gracePeriod || "15"),
        COMPANY_NAME: updatedSettings.companyDetails?.name || "AND Corp Ltd",
        COMPANY_EMAIL: updatedSettings.companyDetails?.email || "admin@AND.com",
        COMPANY_ADDRESS: updatedSettings.companyDetails?.address || "102 Tech Plaza, Innovation Way, Silicon Valley"
      }
    });
    await loadData();
  };

  const uploadProfileImage = async (photoFile) => {
    const formData = new FormData();
    formData.append('Photo', photoFile, 'profile.jpg');

    const updatedEmp = await apiRequest('/employees/me/profile-image', {
      method: 'POST',
      body: formData
    });

    // Refresh server data (attendance logs, etc.)
    await loadData();

    // Immediately update local employees state with cache-busted image URL
    try {
      const newUrl = updatedEmp.FaceImagePath
        ? `${import.meta.env.VITE_UPLOADS_URL}/employee_faces/${updatedEmp.FaceImagePath}?t=${Date.now()}`
        : '/default_avatar.png';

      setEmployees(prev => prev.map(emp => (
        emp.id === updatedEmp.EmployeeId ? { ...emp, faceImage: newUrl } : emp
      )));
    } catch (e) {
      // ignore state update errors
    }

    return updatedEmp;
  };

  return (
    <AttendanceContext.Provider value={{
      employees,
      attendanceLogs,
      leaveRequests,
      settings,
      holidays,
      currentEmployeeId,
      setCurrentEmployee: setCurrentEmployeeId,

      // Auth states
      isAuthenticated,
      user,
      login,
      logout,
      changePassword,

      // Database Operations
      addEmployee,
      updateEmployee,
      deleteEmployee,
      addHoliday,
      deleteHoliday,
      recordCheckIn,
      recordCheckOut,
      applyLeave,
      updateLeaveStatus,
      updateSettings,
      uploadProfileImage
    }}>
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => useContext(AttendanceContext);
