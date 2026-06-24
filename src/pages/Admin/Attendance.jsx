import React, { useState } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { Search, Calendar, Download, FileText, CheckCircle2, AlertTriangle, XCircle, Clock, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, ArrowUpDown } from 'lucide-react';

export default function Attendance() {
  const { attendanceLogs } = useAttendance();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortColumn, setSortColumn] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');

  const statuses = ['All', 'Present', 'Late', 'Absent', 'On Leave'];

  // Handle filter updates
  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handleFromDateChange = (value) => {
    setFromDate(value);
    setCurrentPage(1);
  };

  const handleToDateChange = (value) => {
    setToDate(value);
    setCurrentPage(1);
  };

  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  // Filter logs by search, status and date range
  const filteredLogs = attendanceLogs.filter(log => {
    const matchesSearch = log.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.employeeId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' || log.status === statusFilter;
    const matchesDate = (!fromDate || log.date >= fromDate) && (!toDate || log.date <= toDate);
    return matchesSearch && matchesStatus && matchesDate;
  });

  // Sort logs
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

  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  // Pagination calculation
  const totalRecords = filteredLogs.length;
  const totalPages = Math.ceil(totalRecords / rowsPerPage);
  const validCurrentPage = Math.min(Math.max(1, currentPage), Math.max(1, totalPages));
  const startIndex = (validCurrentPage - 1) * rowsPerPage;
  const endIndex = Math.min(startIndex + rowsPerPage, totalRecords);
  const paginatedLogs = sortedLogs.slice(startIndex, endIndex);

  // Export CSV (Excel format compatibility) using sorted order
  const handleExportCSV = () => {
    const headers = ['Employee ID', 'Employee Name', 'Date', 'Check In', 'Check Out', 'Status', 'Verification Score'];
    const rows = sortedLogs.map(log => [
      log.employeeId,
      log.employeeName,
      log.date,
      log.checkIn,
      log.checkOut,
      log.status,
      log.verificationScore
    ]);

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(','), ...rows.map(e => e.map(val => `"${val}"`).join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `attendance_report_${fromDate || 'start'}_to_${toDate || 'end'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export PDF using sorted order
  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank');
    const tableRows = sortedLogs.map(log => `
      <tr>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${log.employeeId}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; font-weight: bold;">${log.employeeName}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${log.date}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${log.checkIn}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${log.checkOut}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0;">${log.status}</td>
        <td style="padding: 10px; border-bottom: 1px solid #e2e8f0; text-align: right;">${log.verificationScore}</td>
      </tr>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Attendance Record Sheet</title>
          <style>
            body { font-family: 'Helvetica', sans-serif; color: #334155; margin: 30px; }
            h1 { color: #1e3a8a; font-size: 24px; margin-bottom: 5px; }
            p { font-size: 12px; color: #64748b; margin-top: 0; margin-bottom: 25px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th { text-align: left; padding: 12px 10px; background-color: #f8fafc; border-bottom: 2px solid #e2e8f0; color: #475569; }
          </style>
        </head>
        <body>
          <h1>AND Corp - Attendance Log Report</h1>
          <p>Generated: ${new Date().toLocaleDateString()} | Date Range: ${fromDate || 'All'} to ${toDate || 'All'} | Filtered records: ${sortedLogs.length}</p>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Employee Name</th>
                <th>Date</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Status</th>
                <th style="text-align: right;">Score</th>
              </tr>
            </thead>
            <tbody>
              ${tableRows}
            </tbody>
          </table>
          <script>
            window.onload = function() { window.print(); window.close(); }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const renderSortHeader = (columnKey, label, isRight = false) => {
    const isActive = sortColumn === columnKey;
    return (
      <th 
        className={`px-6 py-4 cursor-pointer select-none group hover:bg-slate-100/50 transition-colors ${isRight ? 'text-right' : 'text-left'}`}
        onClick={() => handleSort(columnKey)}
      >
        <div className={`flex items-center gap-1.5 ${isRight ? 'justify-end' : 'justify-start'}`}>
          <span className="text-slate-400 group-hover:text-slate-600 transition-colors">{label}</span>
          <span className="text-slate-400 group-hover:text-slate-600 transition-colors flex items-center">
            {isActive ? (
              sortDirection === 'asc' ? <ChevronUp className="w-3.5 h-3.5 text-blue-600" /> : <ChevronDown className="w-3.5 h-3.5 text-blue-600" />
            ) : (
              <ArrowUpDown className="w-3 h-3 opacity-30 group-hover:opacity-100" />
            )}
          </span>
        </div>
      </th>
    );
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Attendance Ledger</h2>
          <p className="text-slate-500 text-sm">Review audit trails, adjust timings, and export documents</p>
        </div>

        {/* Export Buttons */}
        <div className="flex gap-2.5">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm transition-all"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Excel Export
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition-all active:scale-95"
          >
            <FileText className="w-4 h-4" />
            PDF Report
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="glass-card p-5 rounded-2xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

        {/* Search */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Search Employee</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Name or ID..."
              value={searchTerm}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* From Date */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">From Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="date"
              value={fromDate}
              onChange={(e) => handleFromDateChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-600 font-semibold cursor-pointer"
            />
          </div>
        </div>

        {/* To Date */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">To Date</label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input
              type="date"
              value={toDate}
              onChange={(e) => handleToDateChange(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-600 font-semibold cursor-pointer"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Attendance Status</label>
          <select
            value={statusFilter}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-600 font-semibold cursor-pointer"
          >
            {statuses.map(s => (
              <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Attendance Log Table & Pagination */}
      <div className="glass-card rounded-2xl overflow-hidden flex flex-col">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase border-b border-slate-100">
                {renderSortHeader('employeeId', 'Employee ID')}
                {renderSortHeader('employeeName', 'Employee Name')}
                {renderSortHeader('date', 'Date')}
                {renderSortHeader('checkIn', 'Check In')}
                {renderSortHeader('checkOut', 'Check Out')}
                {renderSortHeader('status', 'Status')}
                {renderSortHeader('verificationScore', 'Confidence Score', true)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-6 py-12 text-center text-slate-400">
                    <Clock className="w-10 h-10 mx-auto stroke-1 mb-3 text-slate-300" />
                    No attendance records match the selected filters.
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => {
                  let statusBadge = null;
                  switch (log.status) {
                    case 'Present':
                      statusBadge = <span className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full text-xs font-bold"><CheckCircle2 className="w-3.5 h-3.5" /> Present</span>;
                      break;
                    case 'Late':
                      statusBadge = <span className="inline-flex items-center gap-1.5 bg-amber-50 text-amber-700 px-2.5 py-1 rounded-full text-xs font-bold"><AlertTriangle className="w-3.5 h-3.5" /> Late</span>;
                      break;
                    case 'Absent':
                      statusBadge = <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 px-2.5 py-1 rounded-full text-xs font-bold"><XCircle className="w-3.5 h-3.5" /> Absent</span>;
                      break;
                    case 'On Leave':
                      statusBadge = <span className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-700 px-2.5 py-1 rounded-full text-xs font-bold"><Calendar className="w-3.5 h-3.5" /> On Leave</span>;
                      break;
                    default:
                      statusBadge = <span className="bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full text-xs font-bold">{log.status}</span>;
                  }

                  const isHigh = parseFloat(log.verificationScore) >= 95;

                  return (
                    <tr key={log.logId} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-400">{log.employeeId}</td>
                      <td className="px-6 py-4 text-slate-800">{log.employeeName}</td>
                      <td className="px-6 py-4 text-slate-600">{log.date}</td>
                      <td className="px-6 py-4 font-mono">{log.checkIn}</td>
                      <td className="px-6 py-4 font-mono">{log.checkOut}</td>
                      <td className="px-6 py-4">{statusBadge}</td>
                      <td className={`px-6 py-4 text-right font-mono ${isHigh ? 'text-emerald-600 font-semibold' : 'text-slate-400'}`}>
                        {log.verificationScore}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white px-6 py-4 border-t border-slate-100 text-sm">
          {/* Max rows selector */}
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
              {[5, 10, 25, 50, 100].map(val => (
                <option key={val} value={val}>{val}</option>
              ))}
            </select>
            <span>entries</span>
          </div>

          {/* Record range descriptor */}
          <div className="text-slate-500 font-medium">
            {totalRecords > 0 ? (
              <>
                Showing <span className="font-semibold text-slate-700">{startIndex + 1}</span> to{' '}
                <span className="font-semibold text-slate-700">{endIndex}</span> of{' '}
                <span className="font-semibold text-slate-700">{totalRecords}</span> records
              </>
            ) : (
              'Showing 0 to 0 of 0 records'
            )}
          </div>

          {/* Page buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={validCurrentPage === 1}
              className={`p-1.5 rounded-lg border transition-all ${
                validCurrentPage === 1 
                  ? 'border-slate-100 text-slate-300 cursor-not-allowed bg-slate-50/50' 
                  : 'border-slate-200 hover:bg-slate-50 text-slate-600 active:scale-95'
              }`}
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
                    className={`w-8 h-8 rounded-lg text-sm font-semibold transition-all ${
                      validCurrentPage === page
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10'
                        : 'text-slate-600 hover:bg-slate-50 border border-transparent hover:border-slate-200'
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={validCurrentPage === totalPages}
              className={`p-1.5 rounded-lg border transition-all ${
                validCurrentPage === totalPages 
                  ? 'border-slate-100 text-slate-300 cursor-not-allowed bg-slate-50/50' 
                  : 'border-slate-200 hover:bg-slate-50 text-slate-600 active:scale-95'
              }`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
