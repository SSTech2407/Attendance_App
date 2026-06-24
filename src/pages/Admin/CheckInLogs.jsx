import React, { useState } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { LogIn, ArrowRight, ShieldCheck, Clock, Camera, ChevronDown, ChevronUp } from 'lucide-react';

export default function CheckInLogs() {
  const { attendanceLogs } = useAttendance();
  const todayDate = new Date().toISOString().split('T')[0];
  const [showOnlyLate, setShowOnlyLate] = useState(false);
  const [expandedLogIds, setExpandedLogIds] = useState(new Set());

  const toggleExpandLog = (logId) => {
    setExpandedLogIds(prev => {
      const next = new Set(prev);
      if (next.has(logId)) {
        next.delete(logId);
      } else {
        next.add(logId);
      }
      return next;
    });
  };

  // Filter today's check-ins (checkIn !== '-')
  let checkInsToday = attendanceLogs.filter(l => l.date === todayDate && l.checkIn !== '-');
  
  if (showOnlyLate) {
    checkInsToday = checkInsToday.filter(l => l.status === 'Late');
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Today's Check-In Feed</h2>
          <p className="text-slate-500 text-sm">Realtime log of employee entries via camera check-in</p>
        </div>
        
        {/* Toggle Filter */}
        <label className="flex items-center gap-2 cursor-pointer bg-white border border-slate-200 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors">
          <input 
            type="checkbox" 
            checked={showOnlyLate}
            onChange={(e) => setShowOnlyLate(e.target.checked)}
            className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500/20 cursor-pointer"
          />
          Show Only Late Arrivals
        </label>
      </div>

      {/* Grid of feed */}
      {checkInsToday.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-2xl">
          <LogIn className="w-12 h-12 text-slate-300 mx-auto stroke-1 mb-4" />
          <h3 className="text-lg font-bold text-slate-700">No Check-ins Found</h3>
          <p className="text-slate-400 text-sm mt-1">No employees checked in under the selected criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {checkInsToday.map((log) => {
            const isLate = log.status === 'Late';
            return (
              <div 
                key={log.logId}
                className={`glass-card rounded-2xl p-5 border-l-4 hover:shadow-md transition-all
                  ${isLate ? 'border-l-amber-500' : 'border-l-emerald-500'}
                `}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] text-slate-400 font-semibold font-mono">
                    ID: {log.employeeId}
                  </span>
                </div>

                <h3 className="font-bold text-slate-800 text-base mb-1">{log.employeeName}</h3>

                {/* Dropdown Toggle Button */}
                <button
                  onClick={() => toggleExpandLog(log.logId)}
                  className="w-full flex items-center justify-between px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-650 hover:bg-slate-100 hover:text-slate-800 transition-colors mt-2"
                >
                  <span className="flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-slate-500" />
                    {expandedLogIds.has(log.logId) ? 'Hide Check-in Selfie' : 'View Check-in Selfie'}
                  </span>
                  {expandedLogIds.has(log.logId) ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </button>

                {/* Collapsible Captured Selfie Display */}
                {expandedLogIds.has(log.logId) && (
                  <div className="relative w-full h-80 bg-slate-950/5 rounded-xl overflow-hidden border border-slate-100 flex items-center justify-center mt-3 animate-in fade-in slide-in-from-top-2 duration-200">
                    {log.photoPath ? (
                      <img 
                        src={log.photoPath} 
                        alt={`${log.employeeName} Check-in Capture`} 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <div className="text-center text-slate-450 p-4">
                        <Clock className="w-8 h-8 mx-auto mb-2 text-slate-350 stroke-1" />
                        <p className="text-xs font-semibold">Image Auto-Deleted</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Privacy Retention Policy (1-day limit)</p>
                      </div>
                    )}
                  </div>
                )}
                
                {/* Details */}
                <div className="space-y-3 mt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" /> Check In Time</span>
                    <span className="font-mono font-bold text-slate-700">{log.checkIn}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-slate-400" /> Face Confidence</span>
                    <span className="font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md">{log.verificationScore}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>Entry Status</span>
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase
                      ${isLate ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}
                    `}>
                      {log.status}
                    </span>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
