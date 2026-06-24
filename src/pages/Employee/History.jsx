import React, { useState } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { History as HistoryIcon, CheckCircle2, AlertTriangle, XCircle, Calendar, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, ArrowUpDown } from 'lucide-react';

export default function History() {
  const { currentEmployeeId, attendanceLogs, employees } = useAttendance();
  const employee = employees.find(e => e.id === currentEmployeeId) || employees[0];

  // Logs for this employee
  const myLogs = attendanceLogs.filter(l => l.employeeId === employee.id);

  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');

  // Apply date range filter
  const filteredLogs = myLogs.filter((log) => {
    const matchesFrom = !fromDate || log.date >= fromDate;
    const matchesTo = !toDate || log.date <= toDate;
    return matchesFrom && matchesTo;
  });

  const sortedLogs = [...filteredLogs].sort((a, b) => {
    let valA = a[sortColumn];
    let valB = b[sortColumn];

    if (sortColumn === 'verificationScore') {
      valA = parseFloat(valA) || 0;
      valB = parseFloat(valB) || 0;
    } else {
      valA = valA ? valA.toString().toLowerCase() : '';
      valB = valB ? valB.toString().toLowerCase() : '';
    }

    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const totalRecords = sortedLogs.length;
  const totalPages = Math.max(1, Math.ceil(totalRecords / rowsPerPage));
  const validCurrentPage = Math.min(Math.max(1, currentPage), totalPages);
  const startIndex = (validCurrentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalRecords);
  const paginatedLogs = sortedLogs.slice(startIndex, endIndex);

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const sortIndicator = (column) => {
    if (sortColumn !== column) return '↕';
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Your Attendance History</h2>
        <p className="text-slate-500 text-sm">Review all biometric entries and logs registered to your account</p>
      </div>

      {/* Date range filter */}
      <div className="glass-card p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">From Date</label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1 uppercase tracking-wider">To Date</label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Logs Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase border-b border-slate-100">
                <th
                  className="px-6 py-4 cursor-pointer select-none group hover:bg-slate-100/50 transition-colors"
                  onClick={() => handleSort('date')}
                >
                  <div className="flex items-center gap-2">
                    <span>Date</span>
                    <span className="text-slate-400 text-xs">{sortIndicator('date')}</span>
                  </div>
                </th>
                <th
                  className="px-6 py-4 cursor-pointer select-none group hover:bg-slate-100/50 transition-colors"
                  onClick={() => handleSort('checkIn')}
                >
                  <div className="flex items-center gap-2">
                    <span>Check In</span>
                    <span className="text-slate-400 text-xs">{sortIndicator('checkIn')}</span>
                  </div>
                </th>
                <th
                  className="px-6 py-4 cursor-pointer select-none group hover:bg-slate-100/50 transition-colors"
                  onClick={() => handleSort('checkOut')}
                >
                  <div className="flex items-center gap-2">
                    <span>Check Out</span>
                    <span className="text-slate-400 text-xs">{sortIndicator('checkOut')}</span>
                  </div>
                </th>
                <th
                  className="px-6 py-4 cursor-pointer select-none group hover:bg-slate-100/50 transition-colors"
                  onClick={() => handleSort('status')}
                >
                  <div className="flex items-center gap-2">
                    <span>Status</span>
                    <span className="text-slate-400 text-xs">{sortIndicator('status')}</span>
                  </div>
                </th>
                <th
                  className="px-6 py-4 text-right cursor-pointer select-none group hover:bg-slate-100/50 transition-colors"
                  onClick={() => handleSort('verificationScore')}
                >
                  <div className="flex justify-end items-center gap-2">
                    <span>Verification Score</span>
                    <span className="text-slate-400 text-xs">{sortIndicator('verificationScore')}</span>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
              {totalRecords === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-400">
                    <HistoryIcon className="w-10 h-10 mx-auto stroke-1 mb-2 text-slate-300" />
                    No attendance logs found for your account.
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => {
                  let badge = null;
                  if (log.status === 'Present') {
                    badge = <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md text-xs font-bold"><CheckCircle2 className="w-3 h-3" /> Present</span>;
                  } else if (log.status === 'Late') {
                    badge = <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md text-xs font-bold"><AlertTriangle className="w-3 h-3" /> Late</span>;
                  } else if (log.status === 'Absent') {
                    badge = <span className="inline-flex items-center gap-1 bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md text-xs font-bold"><XCircle className="w-3 h-3" /> Absent</span>;
                  } else if (log.status === 'On Leave') {
                    badge = <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md text-xs font-bold"><Calendar className="w-3 h-3" /> On Leave</span>;
                  }

                  return (
                    <tr key={log.logId} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-slate-800 font-bold">{log.date}</td>
                      <td className="px-6 py-4 font-mono">{log.checkIn}</td>
                      <td className="px-6 py-4 font-mono">{log.checkOut}</td>
                      <td className="px-6 py-4">{badge}</td>
                      <td className="px-6 py-4 text-right font-mono text-slate-500">{log.verificationScore}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white px-6 py-4 border-t border-slate-100 text-sm">
          <div className="flex items-center gap-2 text-slate-500">
            <span>Show</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-slate-50 border border-slate-200/80 rounded-xl px-2 py-1 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 text-slate-700 cursor-pointer"
            >
              {[5, 10, 20, 50].map(val => (
                <option key={val} value={val}>{val}</option>
              ))}
            </select>
            <span>entries</span>
          </div>

          <div className="text-slate-500 font-medium">
            {totalRecords > 0 ? (
              <>Showing <span className="font-semibold text-slate-700">{startIndex + 1}</span> to <span className="font-semibold text-slate-700">{endIndex}</span> of <span className="font-semibold text-slate-700">{totalRecords}</span> records</>
            ) : (
              'Showing 0 to 0 of 0 records'
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={validCurrentPage === 1}
              className={`p-1.5 rounded-lg border transition-all ${validCurrentPage === 1 ? 'border-slate-100 text-slate-300 cursor-not-allowed bg-slate-50/50' : 'border-slate-200 hover:bg-slate-50 text-slate-600 active:scale-95'}`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => {
                if (totalPages > 5) {
                  if (page !== 1 && page !== totalPages && Math.abs(page - validCurrentPage) > 1) {
                    if (page === 2 && validCurrentPage > 3) return <span key="dots-start" className="px-1 text-slate-400">...</span>;
                    if (page === totalPages - 1 && validCurrentPage < totalPages - 2) return <span key="dots-end" className="px-1 text-slate-400">...</span>;
                    return null;
                  }
                }

                return (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg text-sm font-semibold transition-all ${validCurrentPage === page ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10' : 'text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-200'}`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={validCurrentPage === totalPages}
              className={`p-1.5 rounded-lg border transition-all ${validCurrentPage === totalPages ? 'border-slate-100 text-slate-300 cursor-not-allowed bg-slate-50/50' : 'border-slate-200 hover:bg-slate-50 text-slate-600 active:scale-95'}`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
