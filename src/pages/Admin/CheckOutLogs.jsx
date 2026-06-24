import React from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { LogOut, Clock, Calendar, BarChart } from 'lucide-react';

export default function CheckOutLogs() {
  const { attendanceLogs } = useAttendance();
  const todayDate = new Date().toISOString().split('T')[0];

  // Filter logs for today that have a checkout (checkOut !== '-')
  const checkOutsToday = attendanceLogs.filter(l => l.date === todayDate && l.checkOut !== '-');

  // Utility to calculate duration between "08:30 AM" and "01:00 PM"
  const calculateDuration = (inTime, outTime) => {
    if (inTime === '-' || outTime === '-') return '-';
    
    try {
      const parseTime = (timeStr) => {
        const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (!match) return 0;
        let hrs = Number(match[1]);
        const mins = Number(match[2]);
        const meridian = match[3].toUpperCase();
        if (meridian === 'PM' && hrs !== 12) hrs += 12;
        if (meridian === 'AM' && hrs === 12) hrs = 0;
        return hrs * 60 + mins;
      };

      const inMins = parseTime(inTime);
      const outMins = parseTime(outTime);
      const diff = outMins - inMins;
      
      if (diff <= 0) return '-';
      const h = Math.floor(diff / 60);
      const m = diff % 60;
      return `${h} hrs ${m} mins`;
    } catch (e) {
      return '-';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Today's Check-Out Feed</h2>
        <p className="text-slate-500 text-sm">Realtime log of exit timestamps and duration calculation</p>
      </div>

      {/* Grid of feed */}
      {checkOutsToday.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-2xl">
          <LogOut className="w-12 h-12 text-slate-300 mx-auto stroke-1 mb-4" />
          <h3 className="text-lg font-bold text-slate-700">No Check-outs Yet</h3>
          <p className="text-slate-400 text-sm mt-1">Checked out employees will show up here along with their shift duration.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {checkOutsToday.map((log) => {
            const duration = calculateDuration(log.checkIn, log.checkOut);
            return (
              <div key={log.logId} className="glass-card rounded-2xl p-5 border-l-4 border-l-blue-500 hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] text-slate-405 text-slate-400 font-semibold font-mono">
                    ID: {log.employeeId}
                  </span>
                </div>

                <h3 className="font-bold text-slate-800 text-base mb-1">{log.employeeName}</h3>

                {/* Details */}
                <div className="space-y-3 mt-4">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" /> Entry Time</span>
                    <span className="font-mono text-slate-700">{log.checkIn}</span>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1.5"><LogOut className="w-4 h-4 text-slate-400" /> Exit Time</span>
                    <span className="font-mono text-slate-700 font-bold">{log.checkOut}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <span className="flex items-center gap-1.5"><BarChart className="w-4 h-4 text-slate-400" /> Session Duration</span>
                    <span className="font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">{duration}</span>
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
