import React from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import {
  Users, CheckCircle2, AlertTriangle, XCircle, LogOut, Percent,
  MapPin, Clock, ArrowUpRight, ShieldAlert, Heart
} from 'lucide-react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip
} from 'recharts';

export default function Dashboard() {
  const { employees, attendanceLogs, leaveRequests } = useAttendance();
  const todayDate = new Date().toISOString().split('T')[0];
  const formattedToday = new Date().toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  // 1. Calculate today's metrics dynamically
  const totalEmployees = employees.length;
  const logsToday = attendanceLogs.filter(log => log.date === todayDate);

  const presentToday = logsToday.filter(l => l.status === 'Present' || l.status === 'Late').length;
  const lateToday = logsToday.filter(l => l.status === 'Late').length;
  const checkedOutToday = logsToday.filter(l => l.checkOut !== '-').length;
  const onLeaveToday = logsToday.filter(l => l.status === 'On Leave').length;

  const eligibleTodayEmployees = employees.filter(emp => {
    const empJoinDate = emp.createdAt?.slice(0, 10);
    if (!empJoinDate) return true;
    if (empJoinDate < todayDate) return true;
    return logsToday.some(log => log.employeeId === emp.id);
  }).length;

  const isTodaySunday = new Date().getDay() === 0;
  // Absent calculation: employees who are eligible to be marked absent and aren't present or on leave today
  const absentToday = isTodaySunday ? 0 : Math.max(0, eligibleTodayEmployees - presentToday - onLeaveToday);

  const attendanceRate = eligibleTodayEmployees > onLeaveToday
    ? ((presentToday / (eligibleTodayEmployees - onLeaveToday)) * 100).toFixed(0)
    : 0;

  // 2. Donut Chart Data: Today's Distribution
  const pieData = [
    { name: 'Present', value: presentToday - lateToday, color: '#3b82f6' }, // Blue
    { name: 'Late', value: lateToday, color: '#f59e0b' },                   // Amber
    { name: 'On Leave', value: onLeaveToday, color: '#a855f7' },            // Purple
    { name: 'Absent', value: absentToday > 0 ? absentToday : 0, color: '#ef4444' } // Red
  ];



  // 5. Employees Currently in Office: Present today and checkOut is '-'
  const employeesInOffice = logsToday
    .filter(log => (log.status === 'Present' || log.status === 'Late') && log.checkOut === '-')
    .map(log => {
      const emp = employees.find(e => e.id === log.employeeId);
      return {
        id: log.employeeId,
        name: log.employeeName,
        checkIn: log.checkIn,
        photo: emp?.faceImage || '/default_avatar.png'
      };
    });

  // Recent activity table (Today's entries only)
  const recentLogs = [...attendanceLogs]
    .filter(log => log.date === todayDate)
    .sort((a, b) => b.logId.localeCompare(a.logId));

  return (
    <div className="space-y-6">

      {/* Upper Welcome Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">System Control Room</h2>
          <p className="text-slate-500 text-sm">Dashboard Overview for Today: {formattedToday}</p>
        </div>
      </div>

      {/* 1. Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">

        {/* Total Employees */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Staff</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-1">{totalEmployees}</h3>
          </div>
          <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Present Today */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Present Today</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-1">{presentToday}</h3>
          </div>
          <div className="bg-emerald-50 text-emerald-600 p-2.5 rounded-xl">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        {/* Absent Today */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Absent Today</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-1">{absentToday > 0 ? absentToday : 0}</h3>
          </div>
          <div className="bg-rose-50 text-rose-600 p-2.5 rounded-xl">
            <XCircle className="w-5 h-5" />
          </div>
        </div>

        {/* Late Arrivals */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Late Arrivals</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-1">{lateToday}</h3>
          </div>
          <div className="bg-amber-50 text-amber-600 p-2.5 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Checked Out */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Checked Out</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-1">{checkedOutToday}</h3>
          </div>
          <div className="bg-indigo-50 text-indigo-600 p-2.5 rounded-xl">
            <LogOut className="w-5 h-5" />
          </div>
        </div>

        {/* Attendance % */}
        <div className="glass-card glass-card-hover p-4 rounded-2xl flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Attendance %</p>
            <h3 className="text-2xl font-bold text-slate-800 mt-1">{attendanceRate}%</h3>
          </div>
          <div className="bg-teal-50 text-teal-600 p-2.5 rounded-xl">
            <Percent className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* Today's Summary & Status Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Today's Attendance Overview Donut Chart */}
        <div className="glass-card p-6 rounded-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">Today's Distribution</h3>
            <p className="text-xs text-slate-400 mb-4">Breakdown of staff current state</p>
          </div>
          <div className="h-48 relative flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  itemStyle={{ fontSize: '12px', color: '#1e293b' }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center label */}
            <div className="absolute text-center">
              <span className="text-3xl font-extrabold text-slate-800">{presentToday}</span>
              <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">In Office</p>
            </div>
          </div>

          {/* Custom legend */}
          <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-slate-100">
            {pieData.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-xs text-slate-600 font-medium">{d.name}: {d.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Employees Currently In Office (Shifted Up & Expanded) */}
        <div className="glass-card p-6 rounded-2xl lg:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start mb-1">
              <h3 className="text-lg font-bold text-slate-800">Currently in Office</h3>
              <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 animate-pulse">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
                Live Feed
              </span>
            </div>
            <p className="text-xs text-slate-400 mb-4">Checked in staff present in building</p>
          </div>

          <div className="flex-1 overflow-y-auto max-h-60 pr-1">
            {employeesInOffice.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-slate-400">
                <Clock className="w-8 h-8 mb-2 stroke-1" />
                <p className="text-xs">Office is empty</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {employeesInOffice.map((emp) => (
                  <div key={emp.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors">
                    <div className="flex items-center gap-3">
                      <img src={emp.photo} alt={emp.name} className="w-10 h-10 rounded-lg object-cover" />
                      <div>
                        <h4 className="text-xs font-bold text-slate-700">{emp.name}</h4>
                        <p className="text-[10px] text-slate-400">ID: {emp.id}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">
                        In: {emp.checkIn}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* 5. Recent Attendance Activity Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Recent Attendance Activity</h3>
            <p className="text-xs text-slate-400 mt-0.5">Most recent logs generated by biometric scans</p>
          </div>
          <span className="text-xs font-medium text-blue-600 cursor-pointer hover:underline">View All Logs</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase border-b border-slate-100">
                <th className="px-6 py-4">Employee ID</th>
                <th className="px-6 py-4">Employee Name</th>
                <th className="px-6 py-4">Check In</th>
                <th className="px-6 py-4">Check Out</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Verification Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
              {recentLogs.map((log) => {
                let statusBadge = (
                  <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                    Present
                  </span>
                );
                if (log.status === 'Late') {
                  statusBadge = (
                    <span className="bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                      Late
                    </span>
                  );
                } else if (log.status === 'Absent') {
                  statusBadge = (
                    <span className="bg-rose-50 text-rose-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                      Absent
                    </span>
                  );
                } else if (log.status === 'On Leave') {
                  statusBadge = (
                    <span className="bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full text-xs font-semibold">
                      On Leave
                    </span>
                  );
                }

                // Color score based on accuracy
                const scoreNum = parseFloat(log.verificationScore);
                const isHigh = scoreNum >= 95;

                return (
                  <tr key={log.logId} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-400">{log.employeeId}</td>
                    <td className="px-6 py-4 text-slate-800">{log.employeeName}</td>
                    <td className="px-6 py-4">{log.checkIn}</td>
                    <td className="px-6 py-4">{log.checkOut}</td>
                    <td className="px-6 py-4">{statusBadge}</td>
                    <td className={`px-6 py-4 text-right ${isHigh ? 'text-emerald-600' : 'text-slate-400'}`}>
                      {log.verificationScore !== '-' && (
                        <span className="inline-flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {log.verificationScore}
                        </span>
                      )}
                      {log.verificationScore === '-' && '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
