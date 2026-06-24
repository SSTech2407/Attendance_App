import React, { useState } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { CheckSquare, XCircle, CheckCircle2, RefreshCw, Clock, MessageSquare, AlertCircle } from 'lucide-react';

export default function LeaveRequests() {
  const { leaveRequests, updateLeaveStatus } = useAttendance();
  const [filter, setFilter] = useState('All'); // 'All' | 'Pending' | 'Approved' | 'Rejected'

  const filteredRequests = filter === 'All'
    ? leaveRequests
    : leaveRequests.filter(req => req.status === filter);

  // Utility to calculate days
  const calculateDays = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    const diff = Math.abs(e - s);
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
    return days === 1 ? '1 Day' : `${days} Days`;
  };

  const handleAction = (id, status) => {
    updateLeaveStatus(id, status);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Leave Request Desk</h2>
          <p className="text-slate-500 text-sm">Review leave requests and track employee attendance impact</p>
        </div>
      </div>

      {/* Roster filter tabs */}
      <div className="flex border-b border-slate-200">
        {['All', 'Pending', 'Approved', 'Rejected'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-5 py-3 font-semibold text-sm border-b-2 transition-all
              ${filter === status
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
              }
            `}
          >
            {status} Applications
          </button>
        ))}
      </div>

      {/* Requests Grid */}
      {filteredRequests.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-2xl">
          <CheckSquare className="w-12 h-12 text-slate-300 mx-auto stroke-1 mb-4" />
          <h3 className="text-lg font-bold text-slate-700">No Leave Requests</h3>
          <p className="text-slate-400 text-sm mt-1">There are no leave requests under this category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRequests.map((req) => {
            const isPending = req.status === 'Pending';
            const isApproved = req.status === 'Approved';
            const isRejected = req.status === 'Rejected';
            const duration = calculateDays(req.startDate, req.endDate);

            return (
              <div
                key={req.requestId}
                className={`glass-card rounded-2xl p-5 border-t-4 hover:shadow-md transition-all
                  ${isPending ? 'border-t-amber-500' : isApproved ? 'border-t-emerald-500' : 'border-t-rose-500'}
                `}
              >
                {/* Employee / ID Details */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{req.employeeName}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">ID: {req.employeeId}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase
                    ${isPending ? 'bg-amber-50 text-amber-700 border-amber-200' : isApproved ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}
                  `}>
                    {req.status}
                  </span>
                </div>

                {/* Date range details */}
                <div className="mt-4 grid grid-cols-3 gap-2 bg-slate-50 border border-slate-100 p-3 rounded-xl text-center">
                  <div>
                    <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Start Date</p>
                    <p className="text-xs font-bold text-slate-700 mt-1">{req.startDate}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">End Date</p>
                    <p className="text-xs font-bold text-slate-700 mt-1">{req.endDate}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-semibold text-slate-400 tracking-wider">Duration</p>
                    <p className="text-xs font-bold text-blue-600 mt-1">{duration}</p>
                  </div>
                </div>

                {/* Reason description */}
                <div className="mt-4 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wide flex items-center gap-1">
                    <MessageSquare className="w-3 h-3" /> Description Reason
                  </span>
                  <p className="text-xs text-slate-600 bg-slate-50/50 p-2.5 rounded-xl border border-slate-200/50 leading-relaxed font-medium">
                    {req.reason}
                  </p>
                </div>

                {/* Meta details */}
                <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400 font-semibold border-t border-slate-100 pt-3">
                  <span>Type: <strong className="text-slate-600 font-semibold">{req.leaveType}</strong></span>
                  <span>Submitted: {req.dateSubmitted}</span>
                </div>

                {/* Action panel */}
                {isPending && (
                  <div className="mt-5 pt-3 border-t border-slate-100 flex gap-2">
                    <button
                      onClick={() => handleAction(req.requestId, 'Rejected')}
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 border border-rose-200 hover:bg-rose-50 text-rose-600 font-bold text-xs rounded-xl transition-all shadow-sm active:scale-95"
                    >
                      <XCircle className="w-4 h-4" />
                      Reject Application
                    </button>
                    <button
                      onClick={() => handleAction(req.requestId, 'Approved')}
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow-md shadow-emerald-500/10 active:scale-95"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Approve Application
                    </button>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
