import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, UserCheck, KeyRound, User, ArrowLeft, Loader2, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAttendance } from '../context/AttendanceContext';

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, isAuthenticated, user } = useAttendance();

  // Determine initial role from URL
  const urlRole = searchParams.get('role')?.toUpperCase();
  const targetRole = urlRole === 'EMPLOYEE' ? 'EMPLOYEE' : 'ADMIN';

  // State variables
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Pre-fill credentials if ADMIN for local testing convenience
  useEffect(() => {
    if (targetRole === 'ADMIN') {
      setUsername('admin');
      setPassword('AdminPassword123');
    } else {
      setUsername('');
      setPassword('');
    }
  }, [targetRole]);

  // If already authenticated and matching role, redirect
  useEffect(() => {
    if (isAuthenticated && user?.role === targetRole) {
      navigate(targetRole === 'ADMIN' ? '/admin' : '/employee');
    }
  }, [isAuthenticated, user, targetRole, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError(null);

    const res = await login(username, password);

    setLoading(false);
    if (res.success) {
      const activeRole = localStorage.getItem('AND_user_role');
      if (activeRole === 'ADMIN') {
        navigate('/admin');
      } else if (activeRole === 'EMPLOYEE') {
        navigate('/employee');
      } else {
        navigate('/');
      }
    } else {
      setError(res.message || 'Invalid username or password.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-slate-50 relative overflow-hidden font-sans">
      {/* Background decoration blur blobs */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-blue-400/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-emerald-400/10 blur-[120px] pointer-events-none" />

      {/* Login Card Container */}
      <div className="bg-white/80 backdrop-blur-xl border border-slate-200/50 shadow-2xl rounded-3xl p-8 max-w-md w-full relative z-10 animate-in fade-in zoom-in-95 duration-300">

        {/* Back to Hub Selector Link */}
        <button
          onClick={() => navigate('/')}
          className="absolute top-6 left-6 flex items-center gap-1 text-xs text-slate-400 hover:text-slate-500 hover:text-slate-700 transition-colors font-medium focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Hub
        </button>

        {/* Portal Icon Header */}
        <div className="flex flex-col items-center mt-6 mb-8 text-center">
          <div className={`p-4 rounded-2xl mb-4 transition-transform duration-300 hover:scale-110 shadow-sm
            ${targetRole === 'ADMIN' ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}
          `}>
            {targetRole === 'ADMIN' ? <ShieldCheck className="w-8 h-8" /> : <UserCheck className="w-8 h-8" />}
          </div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight">
            {targetRole === 'ADMIN' ? 'Admin Control Center' : 'Employee Workspace'}
          </h2>
          <p className="text-slate-400 text-xs mt-1.5 max-w-[280px]">
            Please verify credentials to access the secure session gateways.
          </p>
        </div>

        {/* Error Notification Alert */}
        {error && (
          <div className="bg-rose-50 border border-rose-100 text-rose-600 p-3 rounded-2xl text-xs font-semibold flex items-center gap-2 mb-6 animate-in shake duration-200">
            <AlertCircle className="w-4.5 h-4.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Username / ID</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={targetRole === 'ADMIN' ? 'admin' : 'EMP001'}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-700 font-medium"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Security Password</label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl pl-11 pr-11 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-700 font-medium"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-650 transition-colors focus:outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3.5 mt-2 text-white font-bold text-sm rounded-2xl shadow-md transition-all active:scale-[0.98] flex items-center justify-center gap-2
              ${targetRole === 'ADMIN'
                ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/15'
                : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/15'
              }
            `}
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authorizing Credentials...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>

        {/* Dynamic Helper Info footer */}
        <div className="mt-8 pt-6 border-t border-slate-100/50 text-center">
          <p className="text-[10px] text-slate-400">
            {targetRole === 'ADMIN'
              ? 'Authorized Admin Accounts only. Unauthorized access is audited.'
              : 'Sign in using your corporate employee code issued by Admin.'}
          </p>
        </div>

      </div>
    </div>
  );
}
