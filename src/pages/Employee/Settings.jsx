import React, { useState } from 'react';
import { Settings as SettingsIcon, KeyRound, Bell, ShieldAlert, CheckCircle2 } from 'lucide-react';

export default function Settings() {
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [notifications, setNotifications] = useState({
    emailSummary: true,
    checkInTrigger: true,
    maintenanceAlert: false
  });

  const [feedback, setFeedback] = useState(false);

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (!passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      alert('Please fill out all fields.');
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert('Passwords do not match.');
      return;
    }

    setFeedback('password');
    setPasswordForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setTimeout(() => setFeedback(false), 3000);
  };

  const toggleNotification = (key) => {
    setNotifications(prev => {
      const next = { ...prev, [key]: !prev[key] };
      setFeedback('notif');
      setTimeout(() => setFeedback(false), 2000);
      return next;
    });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Portal Settings</h2>
        <p className="text-slate-500 text-sm">Manage notifications and password credentials</p>
      </div>

      {feedback === 'password' && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-semibold flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          Credentials updated successfully! Use your new password at next portal check-in.
        </div>
      )}

      {feedback === 'notif' && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-850 px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-550" />
          Notification preferences updated.
        </div>
      )}

      <div className="space-y-6">
        
        {/* 1. Change Password */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
            <KeyRound className="w-5 h-5 text-emerald-600" />
            Security & Password
          </h3>

          <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Current Password</label>
              <input
                type="password"
                value={passwordForm.oldPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, oldPassword: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all text-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">New Password</label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all text-slate-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Confirm New Password</label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all text-slate-700"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl transition-all shadow-md shadow-emerald-500/10 active:scale-95"
            >
              Update Credentials
            </button>
          </form>
        </div>

        {/* 2. Notifications Toggle */}
        {/* <div className="glass-card p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2 border-b border-slate-100 pb-3">
            <Bell className="w-5 h-5 text-emerald-600" />
            Communication Channels
          </h3>

          <div className="divide-y divide-slate-100 space-y-4">
             */}
            {/* Toggle 1 */}
            {/* <div className="flex items-center justify-between pt-2">
              <div>
                <h4 className="text-sm font-bold text-slate-700">Weekly Summary Email</h4>
                <p className="text-xs text-slate-450 mt-0.5">Send a consolidated report of weekly check-ins and hours.</p>
              </div>
              <button 
                onClick={() => toggleNotification('emailSummary')}
                className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none shadow-inner
                  ${notifications.emailSummary ? 'bg-emerald-500' : 'bg-slate-200'}
                `}
              >
                <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow-sm
                  ${notifications.emailSummary ? 'left-6' : 'left-1'}
                `} />
              </button>
            </div> */}

            {/* Toggle 2 */}
            {/* <div className="flex items-center justify-between pt-4">
              <div>
                <h4 className="text-sm font-bold text-slate-700">Instant Verification Alerts</h4>
                <p className="text-xs text-slate-450 mt-0.5">Receive pushes when camera checks register successfully.</p>
              </div>
              <button 
                onClick={() => toggleNotification('checkInTrigger')}
                className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none shadow-inner
                  ${notifications.checkInTrigger ? 'bg-emerald-500' : 'bg-slate-200'}
                `}
              >
                <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow-sm
                  ${notifications.checkInTrigger ? 'left-6' : 'left-1'}
                `} />
              </button>
            </div> */}

            {/* Toggle 3 */}
            {/* <div className="flex items-center justify-between pt-4">
              <div>
                <h4 className="text-sm font-bold text-slate-700">System Updates & Audits</h4>
                <p className="text-xs text-slate-450 mt-0.5">Notify when biometric engines re-align or thresholds change.</p>
              </div>
              <button 
                onClick={() => toggleNotification('maintenanceAlert')}
                className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none shadow-inner
                  ${notifications.maintenanceAlert ? 'bg-emerald-500' : 'bg-slate-200'}
                `}
              >
                <span className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform shadow-sm
                  ${notifications.maintenanceAlert ? 'left-6' : 'left-1'}
                `} />
              </button>
            </div>

          </div>
        </div> */}

      </div>

    </div>
  );
}
