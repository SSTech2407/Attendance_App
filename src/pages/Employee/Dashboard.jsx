import React from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import {
  User, Calendar as CalendarIcon, Clock, CheckCircle2,
  AlertTriangle, XCircle, FileText, ArrowUpRight
} from 'lucide-react';

export default function Dashboard() {
  const { employees, attendanceLogs, currentEmployeeId } = useAttendance();
  const todayDate = new Date().toISOString().split('T')[0];

  const employee = employees.find(e => e.id === currentEmployeeId) || employees[0];
  const myLogs = attendanceLogs.filter(l => l.employeeId === employee.id);
  const joinDate = employee?.createdAt?.slice(0, 10);

  // Today's specific log
  const todayLog = myLogs.find(l => l.date === todayDate);

  // Roster summaries
  const presentDays = myLogs.filter(l => l.status === 'Present' || l.status === 'Late').length;
  const lateDays = myLogs.filter(l => l.status === 'Late').length;
  const absentDays = myLogs.filter(l => l.status === 'Absent').length;
  const leaveDays = myLogs.filter(l => l.status === 'On Leave').length;
  const totalRosterDays = myLogs.length;

  const attendancePercentage = totalRosterDays > leaveDays
    ? Math.round((presentDays / (totalRosterDays - leaveDays)) * 100)
    : 100;

  // Calculate working hours for today if present & checked out
  const getWorkingHours = () => {
    if (!todayLog || todayLog.checkIn === '-' || todayLog.checkOut === '-') return '0.0 hrs';
    try {
      const parseTime = (str) => {
        const m = str.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (!m) return 0;
        let h = Number(m[1]);
        const mins = Number(m[2]);
        const pm = m[3].toUpperCase() === 'PM';
        if (pm && h !== 12) h += 12;
        if (!pm && h === 12) h = 0;
        return h * 60 + mins;
      };
      const diff = parseTime(todayLog.checkOut) - parseTime(todayLog.checkIn);
      if (diff <= 0) return '0.0 hrs';
      return `${(diff / 60).toFixed(1)} hrs`;
    } catch (e) {
      return '0.0 hrs';
    }
  };

  // Generate Calendar cells for current month dynamically
  const renderCalendarCells = () => {
    const cells = [];
    const today = new Date();
    const currentDay = today.getDate();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');

    // Calculate leading padding days
    const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
    const paddingCount = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;

    for (let i = 0; i < paddingCount; i++) {
      cells.push({ day: '', dateStr: '', status: 'padding' });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${y}-${m}-${String(day).padStart(2, '0')}`;
      const isFuture = day > currentDay;

      const dateObj = new Date(currentYear, currentMonth, day);
      const dayOfWeek = dateObj.getDay();
      const isWeekend = dayOfWeek === 0;

      let dayStatus = 'none'; // 'present' | 'late' | 'absent' | 'leave' | 'weekend' | 'future'
      let logForDay = myLogs.find(l => l.date === dateStr);

      if (joinDate && dateStr < joinDate) {
        dayStatus = 'none';
      } else if (isFuture) {
        dayStatus = 'future';
      } else if (isWeekend) {
        dayStatus = 'weekend';
      } else if (joinDate && dateStr === joinDate && !logForDay) {
        dayStatus = 'none';
      } else if (logForDay) {
        if (logForDay.status === 'Present') dayStatus = 'present';
        else if (logForDay.status === 'Late') dayStatus = 'late';
        else if (logForDay.status === 'On Leave') dayStatus = 'leave';
        else if (logForDay.status === 'Absent') dayStatus = 'absent';
      } else {
        dayStatus = 'absent';
      }

      cells.push({ day, dateStr, status: dayStatus });
    }
    return cells;
  };

  const calendarDays = renderCalendarCells();

  const oneWeekAgoDate = new Date();
  oneWeekAgoDate.setDate(oneWeekAgoDate.getDate() - 6);
  const oneWeekAgoStr = oneWeekAgoDate.toISOString().slice(0, 10);
  const recentLogs = myLogs
    .filter((log) => log.date >= oneWeekAgoStr && log.date <= todayDate)
    .sort((a, b) => b.date.localeCompare(a.date));

  // Color mappings for calendar legend
  const statusColors = {
    present: 'bg-emerald-500 text-white',
    late: 'bg-amber-500 text-white',
    absent: 'bg-rose-500 text-white',
    leave: 'bg-purple-500 text-white',
    weekend: 'bg-slate-100 text-slate-400 border border-slate-200/50',
    future: 'bg-slate-50 text-slate-300 border border-slate-100',
    none: 'bg-slate-100 text-slate-600'
  };

  return (
    <div className="space-y-6">

      {/* 1. Welcome Card */}
      <div className="glass-card rounded-2xl p-6 bg-gradient-to-r from-emerald-600 to-teal-500 text-white flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full" />
        <div className="flex items-center gap-4 z-10">
          {employee?.faceImage ? (
            <img
              src={employee.faceImage}
              alt={employee.name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-white/20 shadow-md"
            />
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/25 flex items-center justify-center text-white/80 shrink-0 shadow-md">
              <User className="w-8 h-8 stroke-[1.5]" />
            </div>
          )}
          <div className="text-center sm:text-left">
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight">Welcome Back, {employee?.name}</h2>
            <p className="text-[10px] bg-white/20 inline-block px-2 py-0.5 rounded-full mt-2 font-bold uppercase tracking-wider">
              Staff ID: {employee?.id}
            </p>
          </div>
        </div>
      </div>

      {/* 2 & 5: Clock and Circle Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Today's Attendance Status */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-800 text-base mb-1">Today's Attendance Status</h3>
            <p className="text-xs text-slate-400 mb-6">Realtime clock statuses</p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wide block">Check In</span>
                <span className="font-mono text-sm font-bold text-slate-850 mt-1 block">{todayLog?.checkIn || '-'}</span>
              </div>
              <div className="bg-slate-50 border border-slate-100 p-3.5 rounded-2xl text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wide block">Check Out</span>
                <span className="font-mono text-sm font-bold text-slate-850 mt-1 block">{todayLog?.checkOut || '-'}</span>
              </div>
            </div>

            <div className="flex justify-between items-center bg-emerald-50/50 border border-emerald-100/50 p-4 rounded-2xl mt-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-600" />
                <div>
                  <span className="text-xs font-bold text-slate-700 block">Logged Hours</span>
                  <span className="text-[10px] text-slate-400">Target: 8.0 hrs</span>
                </div>
              </div>
              <span className="text-sm font-mono font-bold text-emerald-700 bg-emerald-100/50 px-2.5 py-1 rounded-lg">
                {getWorkingHours()}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 text-center">
            <span className="text-[10px] font-bold text-slate-400 uppercase">
              Current Status: <strong className="text-blue-600 font-semibold">{todayLog?.status || 'Not Checked In'}</strong>
            </span>
          </div>
        </div>

        {/* Circular Attendance Percentage Card */}
        <div className="glass-card p-6 rounded-2xl flex flex-col items-center justify-between text-center">
          <div>
            <h3 className="font-bold text-slate-800 text-base mb-1">Monthly Scorecard</h3>
            <p className="text-xs text-slate-400 mb-4">Calculated attendance rating</p>
          </div>

          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* SVG circle */}
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-100"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className="text-emerald-500 transition-all duration-500 ease-out"
                strokeWidth="3.5"
                strokeDasharray={`${attendancePercentage}, 100`}
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold text-slate-800">{attendancePercentage}%</span>
              <p className="text-[9px] uppercase font-bold text-slate-400 tracking-wider">Compliance</p>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 max-w-[200px] mt-4 leading-relaxed">
            Awesome! You maintain an excellent attendance rating for this period.
          </p>
        </div>

        {/* 3. Attendance Summary Cards (Small Column) */}
        <div className="space-y-4">
          <div className="glass-card p-4 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">Present Days</p>
              <h4 className="text-xl font-bold text-slate-800 mt-0.5">{presentDays - lateDays}</h4>
            </div>
            <div className="bg-emerald-50 text-emerald-600 p-2 rounded-xl"><CheckCircle2 className="w-5 h-5" /></div>
          </div>

          <div className="glass-card p-4 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">Late Days</p>
              <h4 className="text-xl font-bold text-slate-800 mt-0.5">{lateDays}</h4>
            </div>
            <div className="bg-amber-50 text-amber-600 p-2 rounded-xl"><AlertTriangle className="w-5 h-5" /></div>
          </div>

          <div className="glass-card p-4 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">Absent Days</p>
              <h4 className="text-xl font-bold text-slate-800 mt-0.5">{absentDays}</h4>
            </div>
            <div className="bg-rose-50 text-rose-600 p-2 rounded-xl"><XCircle className="w-5 h-5" /></div>
          </div>

          <div className="glass-card p-4 rounded-2xl flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">Approved Leave</p>
              <h4 className="text-xl font-bold text-slate-800 mt-0.5">{leaveDays}</h4>
            </div>
            <div className="bg-purple-50 text-purple-600 p-2 rounded-xl"><CalendarIcon className="w-5 h-5" /></div>
          </div>
        </div>

      </div>

      {/* 4. Monthly Attendance Calendar */}
      <div className="glass-card p-6 rounded-2xl">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h3 className="font-bold text-slate-800 text-base">Roster Grid - {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h3>
            <p className="text-xs text-slate-405">Monthly schedule overview</p>
          </div>

          {/* Calendar Status Legend */}
          <div className="flex flex-wrap gap-3 text-[10px] font-bold text-slate-500">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-emerald-500 rounded-sm" /> Present</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-amber-500 rounded-sm" /> Late</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-rose-500 rounded-sm" /> Absent</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-purple-500 rounded-sm" /> Leave</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-slate-100 border border-slate-200/50 rounded-sm" /> Off/Weekend</span>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">
          <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
        </div>

        {/* Calendar Days Grid */}
        <div className="grid grid-cols-7 gap-2">
          {calendarDays.map((cell, idx) => (
            <div
              key={cell.dateStr || `padding-${idx}`}
              className={`h-11 sm:h-14 rounded-xl flex flex-col justify-center items-center font-bold text-xs sm:text-sm select-none transition-transform hover:scale-105 cursor-default
                ${cell.status === 'padding' ? 'opacity-0 pointer-events-none' : (statusColors[cell.status] || statusColors.none)}
              `}
            >
              {cell.status !== 'padding' && <span>{cell.day}</span>}
              {cell.status !== 'padding' && cell.status !== 'weekend' && cell.status !== 'future' && cell.status !== 'none' && (
                <span className="text-[8px] font-extrabold uppercase mt-0.5 opacity-80 hidden sm:block">
                  {cell.status}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 6. Recent Attendance History Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-slate-100">
          <h3 className="font-bold text-slate-800 text-base">Recent Roster History</h3>
          <p className="text-xs text-slate-400 mt-0.5">Logs captured for your employee ID</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase border-b border-slate-100">
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Check In</th>
                <th className="px-6 py-4">Check Out</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Biometric Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
              {recentLogs.slice(0, 5).map((log) => (
                <tr key={log.logId} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-slate-800">{log.date}</td>
                  <td className="px-6 py-4 font-mono">{log.checkIn}</td>
                  <td className="px-6 py-4 font-mono">{log.checkOut}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase
                      ${log.status === 'Present' ? 'bg-emerald-50 text-emerald-700' : log.status === 'Late' ? 'bg-amber-50 text-amber-700' : log.status === 'Absent' ? 'bg-rose-50 text-rose-700' : 'bg-purple-50 text-purple-700'}
                    `}>
                      {log.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-mono text-slate-450">{log.verificationScore}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
