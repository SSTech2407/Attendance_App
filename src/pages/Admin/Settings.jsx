import React, { useState, useEffect } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { Clock, MapPin, ShieldCheck, Save } from 'lucide-react';

export default function Settings() {
  const { settings, updateSettings } = useAttendance();
  const [formData, setFormData] = useState({
    officeTiming: { startTime: '09:00', endTime: '17:00', gracePeriod: '15' },
    gpsRadius: '100',
    faceThreshold: '70',
    companyDetails: { name: 'AND Corp Ltd', address: '102 Tech Plaza, Innovation Way, Silicon Valley', email: 'admin@AND.com' }
  });
  const [saveStatus, setSaveStatus] = useState(false);

  // Sync state when settings are loaded from context (async database call)
  useEffect(() => {
    if (settings) {
      setFormData({
        ...settings,
        officeTiming: {
          startTime: settings.officeTiming?.startTime || '09:00',
          endTime: settings.officeTiming?.endTime || '17:00',
          gracePeriod: settings.officeTiming?.gracePeriod || '15',
        },
        companyDetails: {
          name: settings.companyDetails?.name || 'AND Corp Ltd',
          email: settings.companyDetails?.email || 'admin@AND.com',
          address: settings.companyDetails?.address || '102 Tech Plaza, Innovation Way, Silicon Valley',
        }
      });
    }
  }, [settings]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNestedChange = (section, key, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings(formData);
    setSaveStatus(true);
    setTimeout(() => setSaveStatus(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">System Configuration</h2>
          <p className="text-slate-500 text-sm">Fine-tune face recognition algorithms, GPS gates and office hours</p>
        </div>
      </div>

      {saveStatus && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3.5 rounded-xl text-sm font-semibold flex items-center gap-2 animate-in fade-in duration-200">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          Settings updated successfully. All biometric systems are re-calibrating.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* 1. Office Timings */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <Clock className="w-5 h-5 text-blue-500" />
            Shift Schedule & Timings
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Shift Start (Office Time)</label>
              <input 
                type="time" 
                value={formData.officeTiming?.startTime || ''}
                onChange={(e) => handleNestedChange('officeTiming', 'startTime', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/10 cursor-pointer"
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Shift End (Checkout Time)</label>
              <input 
                type="time" 
                value={formData.officeTiming?.endTime || ''}
                onChange={(e) => handleNestedChange('officeTiming', 'endTime', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/10 cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Grace Period (Minutes)</label>
              <input 
                type="number" 
                value={formData.officeTiming?.gracePeriod || ''}
                onChange={(e) => handleNestedChange('officeTiming', 'gracePeriod', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/10"
              />
            </div>
          </div>
          <p className="text-[10px] text-slate-400">Entries after standard time + grace period will automatically flag check-ins as "Late".</p>
        </div>

        {/* 2. Biometrics & GPS */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-500" />
            Face Biometrics & Location Bounds
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Face Recognition Threshold (%)</label>
              <div className="flex items-center gap-3">
                <input 
                  type="range" 
                  name="faceThreshold"
                  min="50" 
                  max="99" 
                  value={formData.faceThreshold || ''}
                  onChange={handleInputChange}
                  className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <span className="font-mono text-sm font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg border border-slate-200/50">
                  {formData.faceThreshold || ''}%
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">High thresholds prevent spoofing but might require closer scanner alignments.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">GPS Fence Radius (Meters)</label>
              <div className="flex items-center gap-3">
                <input 
                  type="number" 
                  name="gpsRadius"
                  value={formData.gpsRadius || ''}
                  onChange={handleInputChange}
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/10"
                />
                <span className="text-xs text-slate-400 shrink-0">meters</span>
              </div>
              <p className="text-[10px] text-slate-400 mt-2">Maximum allowed distance from corporate GPS pin for Employee Portal attendance marking.</p>
            </div>
          </div>
        </div>

        {/* 3. Company Profile */}
        <div className="glass-card p-6 rounded-2xl space-y-4">
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <MapPin className="w-5 h-5 text-purple-500" />
            Corporate Profile Details
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Company Name</label>
              <input 
                type="text" 
                value={formData.companyDetails?.name || ''}
                onChange={(e) => handleNestedChange('companyDetails', 'name', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/10"
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Contact Email Address</label>
              <input 
                type="email" 
                value={formData.companyDetails?.email || ''}
                onChange={(e) => handleNestedChange('companyDetails', 'email', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/10"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">Headquarters Address</label>
              <input 
                type="text" 
                value={formData.companyDetails?.address || ''}
                onChange={(e) => handleNestedChange('companyDetails', 'address', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-sm text-slate-700 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/10"
              />
            </div>
          </div>
        </div>


        {/* Form Action */}
        <div className="flex justify-end pt-2">
          <button 
            type="submit"
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-md shadow-blue-500/10 transition-all active:scale-95"
          >
            <Save className="w-4 h-4" />
            Apply Settings
          </button>
        </div>

      </form>
    </div>
  );
}

