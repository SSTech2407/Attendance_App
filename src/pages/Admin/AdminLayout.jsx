import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, LogIn, LogOut, FileBarChart,
  Settings, Award, Heart, CheckSquare, ShieldCheck, ChevronLeft, ChevronRight, Menu, Bell, User
} from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';

export default function AdminLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [time, setTime] = useState(new Date());
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { settings, logout, user } = useAttendance();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Employees', path: '/admin/employees', icon: Users },
    { name: 'Attendance', path: '/admin/attendance', icon: Calendar },
    { name: 'Check-In Logs', path: '/admin/checkin-logs', icon: LogIn },
    { name: 'Check-Out Logs', path: '/admin/checkout-logs', icon: LogOut },
    // { name: 'Reports', path: '/admin/reports', icon: FileBarChart },
    { name: 'Holidays', path: '/admin/holidays', icon: Award },
    { name: 'Leave Requests', path: '/admin/leaves', icon: CheckSquare },
    { name: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const handleNavigate = (path) => {
    navigate(path);
    setIsMobileOpen(false);
  };

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });

  return (
    <div className="flex h-screen bg-slate-50/50 overflow-hidden font-sans">

      {/* Mobile Menu Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar - Desktop and Mobile */}
      <aside
        className={`fixed inset-y-0 left-0 bg-white border-r border-slate-200 z-50 flex flex-col transition-all duration-300
          ${isCollapsed ? 'w-20' : 'w-64'} 
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:relative
        `}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="bg-blue-600 p-2 rounded-lg text-white shrink-0 shadow-md shadow-blue-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            {!isCollapsed && (
              <span className="font-bold text-lg text-slate-800 tracking-tight whitespace-nowrap">
                AND <span className="text-blue-600">Admin</span>
              </span>
            )}
          </div>
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <button
                key={item.name}
                onClick={() => handleNavigate(item.path)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium text-sm group
                  ${isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/10'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }
                `}
                title={isCollapsed ? item.name : ''}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                {!isCollapsed && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all`}
            title={isCollapsed ? 'Logout' : ''}
          >
            <LogOut className="w-5 h-5 shrink-0 text-slate-400 hover:text-red-500" />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Dashboard Shell */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Top Navbar */}
        <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="hidden sm:block">
              <h1 className="text-xl font-bold text-slate-800">{settings.companyDetails.name}</h1>
              <p className="text-xs text-slate-400">Security Attendance Network</p>
            </div>
          </div>

          {/* Time and Admin Profile */}
          <div className="flex items-center gap-6">

            {/* Live Clock */}
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold text-slate-700">{formattedTime}</p>
              <p className="text-xs text-slate-400">{formattedDate}</p>
            </div>

            {/* Notification Bell */}
            <button className="relative p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-500 rounded-full ring-2 ring-white" />
            </button>

            <div className="h-8 w-[1px] bg-slate-200" />

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                className="flex items-center gap-3 hover:bg-slate-50 p-1.5 rounded-2xl transition-all focus:outline-none cursor-pointer"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-800 tracking-tight capitalize">{user?.username || 'admin'}</p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{user?.role === 'ADMIN' ? 'System Admin' : 'Staff'}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0 ring-2 ring-slate-100">
                  <User className="w-5 h-5 stroke-[1.5]" />
                </div>
              </button>

              {isProfileDropdownOpen && (
                <>
                  {/* Backdrop overlay to close dropdown on click outside */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsProfileDropdownOpen(false)}
                  />

                  {/* Floating Menu Card */}
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-slate-100 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                    <div className="px-4 py-2 border-b border-slate-50">
                      <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Signed in as</p>
                      <p className="text-sm font-bold text-slate-700 truncate">{user?.username || 'admin'}</p>
                    </div>
                    <button
                      onClick={() => {
                        setIsProfileDropdownOpen(false);
                        handleLogout();
                      }}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-slate-650 hover:bg-red-50 hover:text-red-600 transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4 text-red-500" />
                      <span className="text-red-650">Logout</span>
                    </button>
                  </div>
                </>
              )}
            </div>

          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6 relative">
          <Outlet />
        </main>
      </div>

    </div>
  );
}
