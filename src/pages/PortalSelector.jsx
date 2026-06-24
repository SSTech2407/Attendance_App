import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, UserCheck, MonitorPlay, LogIn } from 'lucide-react';
import { useAttendance } from '../context/AttendanceContext';

export default function PortalSelector() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAttendance();

  const handlePortalClick = (role) => {
    if (role === 'KIOSK') {
      navigate('/kiosk');
      return;
    }

    if (isAuthenticated && user?.role === role) {
      navigate(role === 'ADMIN' ? '/admin' : '/employee');
    } else {
      navigate(`/login?role=${role}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 relative overflow-hidden font-sans select-none">
      {/* Background blobs for premium look */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-blue-400/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-emerald-400/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <div className="text-center mb-12 z-10">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-semibold border border-blue-100 shadow-sm mb-4">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          Enterprise Grade Biometric System
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight mb-3">
          AND Attendance <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">Suite</span>
        </h1>
        <p className="text-slate-500 text-lg max-w-xl mx-auto">
          Experience our complete modern biometric face recognition system. Select a portal below to begin testing.
        </p>
      </div>

      {/* Grid of portals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl z-10 px-4">

        {/* Admin Dashboard */}
        <div
          onClick={() => handlePortalClick('ADMIN')}
          className="group relative cursor-pointer glass-card glass-card-hover rounded-2xl p-8 flex flex-col items-start hover:-translate-y-1 transition-all duration-300"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-bl-full transition-all duration-300 group-hover:bg-blue-500/10" />
          <div className="bg-blue-50 p-4 rounded-xl text-blue-600 mb-6 group-hover:scale-110 transition-transform duration-300">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2 group-hover:text-blue-600 transition-colors">
            Admin Dashboard
          </h2>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed flex-grow">
            Access staff listings, live check-in feeds, office timings, face recognition matching parameters, leave approval panel, and attendance analytics reports.
          </p>
          <div className="flex items-center text-blue-600 font-semibold text-sm gap-1">
            Open Dashboard
            <LogIn className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Employee Dashboard */}
        <div
          onClick={() => handlePortalClick('EMPLOYEE')}
          className="group relative cursor-pointer glass-card glass-card-hover rounded-2xl p-8 flex flex-col items-start hover:-translate-y-1 transition-all duration-300"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full transition-all duration-300 group-hover:bg-emerald-500/10" />
          <div className="bg-emerald-50 p-4 rounded-xl text-emerald-600 mb-6 group-hover:scale-110 transition-transform duration-300">
            <UserCheck className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2 group-hover:text-emerald-600 transition-colors">
            Employee Portal
          </h2>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed flex-grow">
            Personal portal for staff to verify logs, submit leave requests, check working hour widgets, and record camera selfie check-in or check-out events.
          </p>
          <div className="flex items-center text-emerald-600 font-semibold text-sm gap-1">
            Open Portal
            <LogIn className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Kiosk Mode */}
        <div
          onClick={() => handlePortalClick('KIOSK')}
          className="group relative cursor-pointer glass-card glass-card-hover rounded-2xl p-8 flex flex-col items-start hover:-translate-y-1 transition-all duration-300"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-bl-full transition-all duration-300 group-hover:bg-purple-500/10" />
          <div className="bg-purple-50 p-4 rounded-xl text-purple-600 mb-6 group-hover:scale-110 transition-transform duration-300">
            <MonitorPlay className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2 group-hover:text-purple-600 transition-colors">
            Biometric Kiosk
          </h2>
          <p className="text-slate-500 text-sm mb-6 leading-relaxed flex-grow">
            Full-screen camera scanning kiosk simulating physical wall-mounted face recognition devices. Perfect for front-office lobby deployments.
          </p>
          <div className="flex items-center text-purple-600 font-semibold text-sm gap-1">
            Launch Kiosk
            <LogIn className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

      </div>

      {/* Footer Info */}
      <div className="mt-16 text-center text-xs text-slate-400 max-w-md">
        <p className="mb-2">AND Attendance Suite v2.2.0 • Connected to Live Python Backend</p>
        {/* <p>This prototype utilizes HTML5 camera permissions. Verify that webcam access is permitted in your browser to test live scanning.</p> */}
      </div>
    </div>
  );
}
