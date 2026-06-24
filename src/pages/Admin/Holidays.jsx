import React, { useState } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { Calendar, Plus, Trash2, CalendarDays, Globe, Building } from 'lucide-react';

export default function Holidays() {
  const { holidays, addHoliday, deleteHoliday } = useAttendance();
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHoliday, setNewHoliday] = useState({
    name: '',
    date: '',
    type: 'Public' // 'Public' | 'Company'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newHoliday.name || !newHoliday.date) return;
    addHoliday(newHoliday);
    setNewHoliday({ name: '', date: '', type: 'Public' });
    setShowAddForm(false);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewHoliday(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Holiday Calendar</h2>
          <p className="text-slate-500 text-sm">Configure corporate holidays and regular calendar breaks</p>
        </div>
        
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/10 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Add Holiday
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Holidays List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-100">
              <h3 className="font-bold text-slate-800 text-lg">Upcoming Off Days</h3>
              <p className="text-slate-400 text-xs mt-0.5">Approved office closures</p>
            </div>
            
            <div className="divide-y divide-slate-100">
              {holidays.length === 0 ? (
                <div className="p-12 text-center text-slate-400">
                  <CalendarDays className="w-10 h-10 mx-auto stroke-1 text-slate-300 mb-2" />
                  No holidays configured.
                </div>
              ) : (
                holidays.map((h) => {
                  const isPublic = h.type === 'Public';
                  const formattedDate = new Date(h.date).toLocaleDateString([], {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  });

                  return (
                    <div key={h.id} className="p-5 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl
                          ${isPublic ? 'bg-blue-50 text-blue-600' : 'bg-emerald-50 text-emerald-600'}
                        `}>
                          {isPublic ? <Globe className="w-5 h-5" /> : <Building className="w-5 h-5" />}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 text-sm">{h.name}</h4>
                          <p className="text-xs text-slate-400 mt-0.5">{formattedDate}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border uppercase
                          ${isPublic ? 'bg-blue-50 text-blue-700 border-blue-100' : 'bg-emerald-50 text-emerald-700 border-emerald-100'}
                        `}>
                          {h.type}
                        </span>
                        
                        <button 
                          onClick={() => deleteHoliday(h.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-transparent hover:border-rose-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Add Holiday Form (Sidebar-like block) */}
        <div>
          {showAddForm && (
            <div className="glass-card p-6 rounded-2xl space-y-4 animate-in slide-in-from-right duration-250">
              <h3 className="font-bold text-slate-800 text-lg">Add Custom Break</h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Holiday Title</label>
                  <input 
                    type="text" 
                    name="name"
                    value={newHoliday.name}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Christmas Day"
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Date</label>
                  <input 
                    type="date" 
                    name="date"
                    value={newHoliday.date}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all text-slate-600 font-semibold cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Holiday Scope</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setNewHoliday(prev => ({ ...prev, type: 'Public' }))}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all
                        ${newHoliday.type === 'Public' 
                          ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm' 
                          : 'bg-slate-50 border-slate-200/50 text-slate-500 hover:text-slate-700'
                        }
                      `}
                    >
                      Public / National
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewHoliday(prev => ({ ...prev, type: 'Company' }))}
                      className={`px-4 py-2 text-xs font-bold rounded-xl border transition-all
                        ${newHoliday.type === 'Company' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm' 
                          : 'bg-slate-50 border-slate-200/50 text-slate-500 hover:text-slate-700'
                        }
                      `}
                    >
                      Company Event
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex gap-2">
                  <button 
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-slate-500 font-semibold text-sm hover:bg-slate-50 hover:text-slate-700 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-blue-500/10 active:scale-95"
                  >
                    Register
                  </button>
                </div>
              </form>
            </div>
          )}
          
          {!showAddForm && (
            <div className="glass-card p-6 rounded-2xl text-center flex flex-col items-center justify-center border-dashed border-2 border-slate-200 bg-slate-50/20">
              <Calendar className="w-8 h-8 text-slate-300 stroke-1 mb-2" />
              <p className="text-xs text-slate-500">Need to schedule a new corporate closure or weekend event?</p>
              <button 
                onClick={() => setShowAddForm(true)}
                className="mt-4 text-xs font-bold text-blue-600 hover:text-blue-700"
              >
                Launch Scheduler &rarr;
              </button>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
