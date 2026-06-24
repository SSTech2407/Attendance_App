import React, { useState, useRef } from 'react';
import { useAttendance } from '../../context/AttendanceContext';
import { User, ShieldCheck, Mail, Phone, MapPin, KeyRound, Award, Camera, Loader2 } from 'lucide-react';

export default function Profile() {
  const { currentEmployeeId, employees, uploadProfileImage } = useAttendance();
  const employee = employees.find(e => e.id === currentEmployeeId) || employees[0];
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  const handleAvatarClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setUploadError(null);
    try {
      await uploadProfileImage(file);
    } catch (err) {
      setUploadError(err.message || "Failed to upload image.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Your Profile</h2>
        <p className="text-slate-500 text-sm">Review employee registry data and face scanning templates</p>
      </div>

      {/* Main card */}
      <div className="glass-card rounded-3xl overflow-hidden shadow-sm">

        {/* Banner strip */}
        <div className="h-32 bg-gradient-to-r from-emerald-600 to-teal-500 relative" />

        {/* Profile Details Container */}
        <div className="px-8 pb-8 relative">

          {/* Avatar floating */}
          <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 -mt-14 mb-6 text-center sm:text-left">
            <div className="relative group w-28 h-28 cursor-pointer shadow-md border-4 border-white rounded-3xl overflow-hidden bg-slate-100 ring-4 ring-slate-100/50" onClick={handleAvatarClick}>
              <img
                src={employee.faceImage}
                alt={employee.name}
                className="w-full h-full object-cover group-hover:opacity-80 transition-opacity"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white">
                {uploading ? (
                  <Loader2 className="w-6 h-6 animate-spin" />
                ) : (
                  <Camera className="w-6 h-6" />
                )}
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/jpeg,image/png"
                className="hidden"
              />
            </div>
            <div className="pb-2">
              <h3 className="text-2xl font-black text-slate-850 tracking-tight">{employee.name}</h3>
              {uploadError && <p className="text-xs text-rose-500 font-bold mt-1">{uploadError}</p>}
              {uploading && <p className="text-xs text-teal-650 font-bold mt-1 animate-pulse">Uploading profile photo...</p>}
            </div>
          </div>

          <div className="h-[1px] w-full bg-slate-100 my-6" />

          {/* Grid fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Left Column - Core info */}
            <div className="space-y-4">
              <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-450" /> Registry Details
              </h4>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4.5 space-y-3 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-semibold">Employee ID</span>
                  <strong className="text-slate-700 font-bold font-mono bg-slate-100 px-2 py-0.5 rounded-md">{employee.id}</strong>
                </div>




                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-semibold">Contract Status</span>
                  <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md font-bold text-xs uppercase tracking-wide">
                    {employee.status || 'Active'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column - Contacts */}
            <div className="space-y-4">
              <h4 className="text-xs uppercase font-extrabold text-slate-400 tracking-wider flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-slate-450" /> Contacts & Scope
              </h4>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4.5 space-y-3 text-sm">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-slate-450 shrink-0" />
                  <div className="min-w-0">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Email</span>
                    <a href={`mailto:${employee.email}`} className="text-slate-700 font-bold hover:underline truncate block">{employee.email}</a>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-slate-450 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Mobile Phone</span>
                    <span className="text-slate-700 font-bold">{employee.phone}</span>
                  </div>
                </div>

                {/* <div className="flex items-center gap-3">
                  <MapPin className="w-4 h-4 text-slate-450 shrink-0" />
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Office Roster Desk</span>
                    <span className="text-slate-700 font-bold">Main Floor, Cubicle 402</span>
                  </div>
                </div> */}
              </div>
            </div>

          </div>

          <div className="h-[1px] w-full bg-slate-100 my-6" />

          {/* Biometrics templates information
          <div className="bg-emerald-50/35 border border-emerald-100/50 rounded-2xl p-5 space-y-3">
            <h4 className="text-xs font-bold text-emerald-800 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              Biometric Profile Status
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              Your facial recognition matrix is successfully enrolled and stored locally in corporate encryption vectors.
              Match reliability averages 98.6%. No updates required.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-[10px] font-mono text-emerald-700 bg-white/60 p-3.5 rounded-xl border border-emerald-100/30">
              <div className="flex items-center gap-1.5"><KeyRound className="w-3.5 h-3.5 text-emerald-600" /> <span className="font-bold">Template ID:</span> VTX-NODE-${employee.id}-982A</div>
              <div className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-emerald-600" /> <span className="font-bold">Algorithm:</span> FaceNet v4.2 Liveness Engine</div>
            </div>
          </div> */}

        </div>

      </div>

    </div>
  );
}
