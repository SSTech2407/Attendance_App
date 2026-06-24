import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  User, LayoutDashboard, History, FileText, Settings, LogOut, Menu, X, ArrowLeftRight 
} from 'lucide-react';
import { useAttendance } from '../../context/AttendanceContext';

export default function EmployeeLayout() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { employees, currentEmployeeId, setCurrentEmployee, logout } = useAttendance();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (employees.length === 0) {
    return (
      <div className="flex h-screen bg-slate-50 items-center justify-center font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
          <span className="text-xs font-semibold text-slate-400 animate-pulse">Loading profile...</span>
        </div>
      </div>
    );
  }

  const currentEmp = employees.find(e => e.id === currentEmployeeId) || employees[0];

  const menuItems = [
    { name: 'Dashboard', path: '/employee', icon: LayoutDashboard },
    { name: 'Attendance History', path: '/employee/history', icon: History },
    { name: 'Leave Requests', path: '/employee/leaves', icon: FileText },
    { name: 'Profile', path: '/employee/profile', icon: User },
    { name: 'Settings', path: '/employee/settings', icon: Settings },
  ];

  const handleNavigate = (path) => {
    navigate(path);
    setIsMobileOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar - Desktop and Mobile (Drawer style on mobile) */}
      <aside 
        className={`fixed inset-y-0 left-0 bg-white border-r border-slate-200 z-50 flex flex-col w-64 transition-all duration-300
          ${isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          lg:relative lg:translate-x-0
        `}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-600 p-2 rounded-lg text-white shadow-md shadow-emerald-500/10">
              <User className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg text-slate-800 tracking-tight">
              Staff <span className="text-emerald-600">Portal</span>
            </span>
          </div>
          <button 
            onClick={() => setIsMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Card inside Sidebar */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            {currentEmp.faceImage ? (
              <img 
                src={currentEmp.faceImage} 
                alt={currentEmp.name} 
                className="w-11 h-11 rounded-xl object-cover ring-2 ring-emerald-500/20"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0 ring-2 ring-emerald-500/20">
                <User className="w-6 h-6 stroke-[1.5]" />
              </div>
            )}
            <div className="overflow-hidden">
              <h4 className="font-bold text-slate-700 text-sm truncate">{currentEmp.name}</h4>
            </div>
          </div>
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
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/10' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }
                `}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}`} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-slate-100">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium text-sm text-slate-500 hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut className="w-5 h-5 shrink-0 text-slate-400" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* Header */}
        <header className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0 z-30">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div>
              <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wide border border-emerald-100">
                Logged In
              </span>
            </div>
          </div>

          {/* Tester Session Selector */}
          <div className="flex items-center gap-2">
            {/* <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1">
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Switch Staff:
            </span> */}
            <select 
              value={currentEmployeeId}
              onChange={(e) => setCurrentEmployee(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/10 cursor-pointer"
            >
              {employees.map(e => (
                <option key={e.id} value={e.id}>{e.name} ({e.id})</option>
              ))}
            </select>
          </div>
        </header>

        {/* Dynamic Outlet */}
        <main className="flex-1 overflow-y-auto p-6 relative">
          <Outlet />
        </main>
      </div>

    </div>
  );
}
