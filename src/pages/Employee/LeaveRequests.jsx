import React, { useState } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { CheckSquare, XCircle, CheckCircle2, Calendar, FileText, Send, HelpCircle } from 'lucide-react';

export default function LeaveRequests() {
  const { currentEmployeeId, leaveRequests, applyLeave, employees } = useAttendance();

  const [formData, setFormData] = useState({
    leaveType: 'Annual Leave',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [successBanner, setSuccessBanner] = useState(false);

  const employee = employees.find(e => e.id === currentEmployeeId) || employees[0];
  const myLeaves = leaveRequests.filter(req => req.employeeId === employee.id);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate || !formData.reason) {
      alert('Please fill out all fields.');
      return;
    }

    applyLeave({
      employeeId: employee.id,
      ...formData
    });

    setFormData({
      leaveType: 'Annual Leave',
      startDate: '',
      endDate: '',
      reason: ''
    });

    setSuccessBanner(true);
    setTimeout(() => setSuccessBanner(false), 4000);
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Apply for Leave</h2>
        <p className="text-slate-500 text-sm">Submit out-of-office requests and track approval pipelines</p>
      </div>

      {successBanner && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          Leave request submitted successfully! Pending HR manager review.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Leave application form */}
        <div className="glass-card p-6 rounded-2xl space-y-4 lg:col-span-1">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
            <FileText className="w-5 h-5 text-emerald-600" />
            Apply Leave Form
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Leave Category</label>
              <select
                name="leaveType"
                value={formData.leaveType}
                onChange={handleInputChange}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500/15 cursor-pointer"
              >
                <option value="Annual Leave">Annual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Casual Leave">Casual Leave</option>
                <option value="Maternity Leave">Maternity/Paternity Leave</option>
                <option value="Unpaid Leave">Unpaid Leave</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Start Date</label>
                <input
                  type="date"
                  name="startDate"
                  value={formData.startDate}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 focus:outline-none cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">End Date</label>
                <input
                  type="date"
                  name="endDate"
                  value={formData.endDate}
                  onChange={handleInputChange}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-600 focus:outline-none cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Reason Details</label>
              <textarea
                name="reason"
                value={formData.reason}
                onChange={handleInputChange}
                required
                rows="4"
                placeholder="Brief summary of leave requirements..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/15 focus:border-emerald-500 transition-all resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 rounded-xl transition-all shadow-md shadow-emerald-500/10 active:scale-95"
            >
              <Send className="w-4 h-4" />
              Submit Request
            </button>
          </form>
        </div>

        {/* Previous Leave Request List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-base">Your Out-Of-Office History</h3>
              <p className="text-slate-400 text-xs mt-0.5">Logs of submitted requests</p>
            </div>

            <div className="divide-y divide-slate-100">
              {myLeaves.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <Calendar className="w-10 h-10 mx-auto stroke-1 text-slate-300 mb-2" />
                  No leave requests submitted yet.
                </div>
              ) : (
                myLeaves.map((req) => {
                  const isPending = req.status === 'Pending';
                  const isApproved = req.status === 'Approved';
                  const isRejected = req.status === 'Rejected';

                  return (
                    <div key={req.requestId} className="p-5 hover:bg-slate-50/20 transition-colors">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2.5 py-0.5 rounded-full uppercase">
                            {req.leaveType}
                          </span>
                          <h4 className="font-bold text-slate-800 text-sm mt-2">
                            {req.startDate} to {req.endDate}
                          </h4>
                          <p className="text-xs text-slate-500 mt-2 bg-slate-50 p-2.5 border border-slate-200/40 rounded-xl leading-relaxed">
                            {req.reason}
                          </p>
                        </div>

                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase
                          ${isPending ? 'bg-amber-50 text-amber-700 border-amber-200' : isApproved ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'}
                        `}>
                          {req.status}
                        </span>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400 font-semibold">
                        <span>Request ID: {req.requestId}</span>
                        <span>Submitted: {req.dateSubmitted}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
