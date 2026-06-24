import React, { useState, useEffect, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { useAttendance } from '../../context/AttendanceContext';
import {
  Plus, Search, Grid, List, Edit2, Trash2, Mail, Phone,
  Briefcase, X, Image as ImageIcon, UserCheck, ShieldAlert,
  Camera, RefreshCw, CheckCircle2, Check
} from 'lucide-react';

export default function Employees() {
  const { employees, addEmployee, updateEmployee, deleteEmployee } = useAttendance();
  const [viewMode, setViewMode] = useState('grid'); // 'grid' | 'table'
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmp, setEditingEmp] = useState(null);

  // Biometric Face Enrollment States
  const webcamRef = useRef(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [captureStep, setCaptureStep] = useState('front'); // 'front' | 'left' | 'right' | 'done'
  const [capturedImages, setCapturedImages] = useState({ front: null, left: null, right: null });
  const [cameraError, setCameraError] = useState(false);

  // Submit feedback states
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [captureStatus, setCaptureStatus] = useState('Waiting for camera...');

  // Form states
  const [formData, setFormData] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    faceImage: '',
    password: '',
    confirmPassword: '',
    status: 'Active'
  });

  // Base64 to Blob converter
  const base64ToBlob = (base64, mimeType = 'image/jpeg') => {
    try {
      const byteCharacters = atob(base64.split(',')[1]);
      const byteArrays = [];
      for (let offset = 0; offset < byteCharacters.length; offset += 512) {
        const slice = byteCharacters.slice(offset, offset + 512);
        const byteNumbers = new Array(slice.length);
        for (let i = 0; i < slice.length; i++) {
          byteNumbers[i] = slice.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        byteArrays.push(byteArray);
      }
      return new Blob(byteArrays, { type: mimeType });
    } catch (e) {
      return null;
    }
  };

  const captureFaceStep = useCallback(async () => {
    if (!webcamRef.current) return null;
    const screenshot = webcamRef.current.getScreenshot();
    if (!screenshot) return null;
    return screenshot;
  }, []);

  // Handle open add / edit modal
  const openModal = (emp = null, startCapture = false) => {
    setIsCameraActive(startCapture);
    setCaptureStep('front');
    setCapturedImages({ front: null, left: null, right: null });
    setCameraError(false);
    setError(null);
    setSuccessMessage(null);
    setSubmitting(false);
    setCaptureStatus(startCapture ? 'Starting live capture...' : 'Waiting for camera...');

    if (emp) {
      setEditingEmp(emp);
      setFormData({
        id: emp.id,
        name: emp.name,
        email: emp.email,
        phone: emp.phone,
        faceImage: emp.faceImage,
        password: '',
        confirmPassword: '',
        status: emp.status || 'Active'
      });
    } else {
      setEditingEmp(null);
      // Auto generate ID
      const nextId = 'EMP' + String(employees.length + 1).padStart(3, '0');
      setFormData({
        id: nextId,
        name: '',
        email: '',
        phone: '',
        faceImage: '',
        password: '',
        confirmPassword: '',
        status: 'Active'
      });
    }
    setIsModalOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    let photoBlob = null;

    if (capturedImages.front) {
      photoBlob = base64ToBlob(capturedImages.front);
    }

    if (!editingEmp) {
      if (!formData.password) {
        setError("Password is required.");
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (!capturedImages.front) {
        setError("Please complete the biometric live face enrollment.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (editingEmp) {
        await updateEmployee(formData, photoBlob);
      } else {
        await addEmployee(formData, photoBlob);
      }
      setSuccessMessage('Face template registered successfully.');
      setIsCameraActive(false);
      setCaptureStatus('Face registration complete.');
      setCapturedImages({ front: null, left: null, right: null });
      setTimeout(() => {
        setIsModalOpen(false);
      }, 1200);
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };


  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this employee? This will remove all associated profile structures.')) {
      deleteEmployee(id);
    }
  };

  // Filter & Search
  const filteredEmployees = employees.filter(emp => {
    const matchesSearch = emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Employee Directory</h2>
          <p className="text-slate-500 text-sm">Manage staff records and face enrollment templates</p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-blue-500/15 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {/* Filter and Control Bar */}
      <div className="glass-card p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">

        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by ID, name or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>

        {/* Filters and View Toggles */}
        <div className="flex items-center justify-between md:justify-end gap-4">
          <div className="h-8 w-[1px] bg-slate-200" />

          {/* View Mode Grid/List */}
          <div className="flex bg-slate-50 p-1 rounded-xl border border-slate-200/50">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              title="Grid View"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg transition-all ${viewMode === 'table' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              title="Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>

      {/* Directory Content */}
      {filteredEmployees.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-2xl flex flex-col items-center justify-center">
          <Search className="w-12 h-12 text-slate-300 stroke-1 mb-4" />
          <h3 className="text-lg font-bold text-slate-700">No Employees Found</h3>
          <p className="text-slate-400 text-sm mt-1">Try adjusting your search terms or filters</p>
        </div>
      ) : viewMode === 'grid' ? (

        // Grid View
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredEmployees.map((emp) => (
            <div key={emp.id} className="glass-card glass-card-hover rounded-2xl p-6 flex flex-col items-center text-center relative group">

              {/* Card Actions (Hover Overlay) */}
              <div className="absolute top-4 right-4 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openModal(emp)}
                  className="p-1.5 bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-200 rounded-lg transition-colors shadow-sm"
                  title="Edit Details"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => openModal(emp, true)}
                  className="p-1.5 bg-white border border-slate-200 text-slate-600 hover:text-emerald-600 hover:border-emerald-200 rounded-lg transition-colors shadow-sm"
                  title="Re-register Face"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(emp.id)}
                  className="p-1.5 bg-white border border-slate-200 text-slate-600 hover:text-rose-600 hover:border-rose-200 rounded-lg transition-colors shadow-sm"
                  title="Delete Record"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Employee Photo */}
              <div className="relative mb-4">
                <img
                  src={emp.faceImage}
                  alt={emp.name}
                  className="w-20 h-20 rounded-2xl object-cover ring-4 ring-slate-100"
                />
                <span className="absolute -bottom-1.5 -right-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 p-1 rounded-lg text-[9px] font-extrabold flex items-center gap-0.5 shadow-sm" title="Biometric Face Template Enrolled">
                  <UserCheck className="w-3 h-3" />
                  ID Verified
                </span>
              </div>

              {/* Title & Info */}
              <h3 className="font-bold text-slate-800 text-base mt-2 mb-2">{emp.name}</h3>
              <span className={`text-[9px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ${emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {emp.status || 'Active'}
              </span>

              <div className="h-[1px] w-full bg-slate-100 my-3" />

              {/* Biometric & Profile Status */}
              <div className="w-full space-y-1.5 text-left mb-3">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-500 font-semibold">Biometric:</span>
                  <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-bold">Registered</span>
                </div>
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-500 font-semibold">Profile Image:</span>
                  <span className="bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-bold">Set</span>
                </div>
              </div>

              <div className="h-[1px] w-full bg-slate-100 mb-3" />

              {/* Contact Data */}
              <div className="w-full space-y-2 text-left">
                <div className="flex items-center gap-2.5 text-xs text-slate-500">
                  <Briefcase className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{emp.id}</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-500">
                  <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span className="truncate">{emp.email}</span>
                </div>
                <div className="flex items-center gap-2.5 text-xs text-slate-500">
                  <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                  <span>{emp.phone}</span>
                </div>
              </div>

            </div>
          ))}
        </div>
      ) : (

        // Table View
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs font-semibold uppercase border-b border-slate-100">
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">ID</th>
                  <th className="px-6 py-4">Contact Info</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Biometric</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm font-medium text-slate-700">
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={emp.faceImage} alt={emp.name} className="w-9 h-9 rounded-lg object-cover" />
                        <div>
                          <span className="text-slate-800 font-bold block">{emp.name}</span>
                          <span className="text-[10px] text-slate-400">Profile + Template</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-400">{emp.id}</td>
                    <td className="px-6 py-4">
                      <div className="text-xs space-y-0.5">
                        <p className="text-slate-600 flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" /> {emp.email}</p>
                        <p className="text-slate-400 flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {emp.phone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full ${emp.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                        {emp.status || 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-[10px] font-bold uppercase tracking-wide bg-emerald-50 text-emerald-700 px-2 py-1 rounded">Registered</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => openModal(emp)}
                          className="p-1.5 border border-slate-200 text-slate-500 hover:text-blue-600 hover:border-blue-200 rounded-lg transition-colors bg-white shadow-sm"
                          title="Edit Details"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openModal(emp, true)}
                          className="p-1.5 border border-slate-200 text-slate-500 hover:text-emerald-600 hover:border-emerald-200 rounded-lg transition-colors bg-white shadow-sm"
                          title="Re-register Face"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(emp.id)}
                          className="p-1.5 border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 rounded-lg transition-colors bg-white shadow-sm"
                          title="Delete Record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add/Edit Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">

            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="font-bold text-slate-800 text-lg">
                {editingEmp ? 'Modify Employee Profile' : 'Enroll New Employee Profile'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4" autoComplete="off">

              {/* Dummy inputs to capture Chrome Autofill */}
              <input type="text" style={{ display: 'none' }} name="chrome_dummy_username" />
              <input type="password" style={{ display: 'none' }} name="chrome_dummy_password" />

              {/* Error Notification Alert */}
              {error && (
                <div className="bg-rose-50 border border-rose-100 text-rose-700 px-4 py-3 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-in shake duration-200">
                  <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-rose-500" />
                  <span>{error}</span>
                </div>
              )}
              {successMessage && (
                <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-3 rounded-2xl text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-200">
                  <Check className="w-4.5 h-4.5 shrink-0 text-emerald-500" />
                  <span>{successMessage}</span>
                </div>
              )}

              {/* Identification details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Employee ID</label>
                  <input
                    type="text"
                    name="id"
                    value={formData.id}
                    onChange={handleInputChange}
                    disabled={!!editingEmp}
                    required
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm bg-slate-50 disabled:text-slate-400 font-semibold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter Full Name"
                    autoComplete="new-password"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700"
                  />
                </div>
              </div>



              {/* Contact Data */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Corporate Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    placeholder="[EMAIL_ADDRESS]"
                    autoComplete="new-password"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Phone Number</label>
                  <input
                    type="number"
                    name="phone"
                    maxLength={10}
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter 10 digit mobile number"
                    autoComplete="new-password"
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700"
                  />
                </div>
              </div>

              {/* Employee Status */}
              {editingEmp && (
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Employee Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-700"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              )}

              {/* Password Fields for New Employee */}
              {!editingEmp && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Create Password</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleInputChange}
                      required
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold text-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5 uppercase tracking-wide">Confirm Password</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      required
                      placeholder="••••••••"
                      autoComplete="new-password"
                      className="w-full border border-slate-200 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold text-slate-700"
                    />
                  </div>
                </div>
              )}

              {/* Biometric Live Face Capture (Aadhaar style) */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide">Biometric Face Registration (Liveness Scan)</label>

                {/* 1. Camera is inactive: Show preview of captured angles or start button */}
                {!isCameraActive && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col items-center gap-4">
                    {/* Angle Previews Grid */}
                    <div className="grid grid-cols-3 gap-4 w-full">

                      {/* Front Angle */}
                      <div className="flex flex-col items-center gap-1.5">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Front (Required)</span>
                        <div className="w-20 h-20 bg-slate-200 border border-slate-350 rounded-xl overflow-hidden flex items-center justify-center relative shadow-inner">
                          {capturedImages.front ? (
                            capturedImages.front.startsWith('data:image/png') ? (
                              <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                                <User className="w-8 h-8 stroke-[1.5]" />
                              </div>
                            ) : (
                              <img src={capturedImages.front} alt="Front Face" className="w-full h-full object-cover" />
                            )
                          ) : editingEmp && formData.faceImage ? (
                            <img src={formData.faceImage} alt="Current Face" className="w-full h-full object-cover" />
                          ) : (
                            <ImageIcon className="w-6 h-6 text-slate-400" />
                          )}
                          {capturedImages.front && (
                            <div className="absolute bottom-1 right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow">
                              <Check className="w-2.5 h-2.5" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Left Profile */}
                      <div className="flex flex-col items-center gap-1.5">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Left Profile</span>
                        <div className="w-20 h-20 bg-slate-200 border border-slate-355 rounded-xl overflow-hidden flex items-center justify-center relative shadow-inner">
                          {capturedImages.left ? (
                            capturedImages.left.startsWith('data:image/png') ? (
                              <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                                <User className="w-8 h-8 stroke-[1.5]" />
                              </div>
                            ) : (
                              <img src={capturedImages.left} alt="Left Face" className="w-full h-full object-cover" />
                            )
                          ) : (
                            <ImageIcon className="w-6 h-6 text-slate-400" />
                          )}
                          {capturedImages.left && (
                            <div className="absolute bottom-1 right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow">
                              <Check className="w-2.5 h-2.5" />
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Right Profile */}
                      <div className="flex flex-col items-center gap-1.5">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Right Profile</span>
                        <div className="w-20 h-20 bg-slate-200 border border-slate-355 rounded-xl overflow-hidden flex items-center justify-center relative shadow-inner">
                          {capturedImages.right ? (
                            capturedImages.right.startsWith('data:image/png') ? (
                              <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                                <User className="w-8 h-8 stroke-[1.5]" />
                              </div>
                            ) : (
                              <img src={capturedImages.right} alt="Right Face" className="w-full h-full object-cover" />
                            )
                          ) : (
                            <ImageIcon className="w-6 h-6 text-slate-400" />
                          )}
                          {capturedImages.right && (
                            <div className="absolute bottom-1 right-1 bg-emerald-500 text-white rounded-full p-0.5 shadow">
                              <Check className="w-2.5 h-2.5" />
                            </div>
                          )}
                        </div>
                      </div>

                    </div>

                    {/* Start/Reset Enrollment Buttons */}
                    <button
                      type="button"
                      onClick={() => {
                        setCapturedImages({ front: null, left: null, right: null });
                        setCaptureStep('front');
                        setIsCameraActive(true);
                      }}
                      className="w-full py-2.5 bg-blue-50 text-blue-600 hover:bg-blue-100 border border-blue-250 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Camera className="w-4 h-4" />
                      {capturedImages.front ? 'Re-enroll Biometric Face' : editingEmp ? 'Re-register Face' : 'Start Biometric Face Enrollment'}
                    </button>
                  </div>
                )}

                {/* 2. Camera is Active: Guide & Capture flow */}
                {isCameraActive && (
                  <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col items-center gap-4 text-white relative shadow-2xl">

                    {/* Step guidance badge */}
                    <span className="absolute top-6 left-6 z-20 bg-blue-600/90 text-white px-2.5 py-1 rounded-full text-[9px] font-extrabold uppercase tracking-wider shadow">
                      {captureStep === 'front' && 'Step 1/3: Front Face'}
                      {captureStep === 'left' && 'Step 2/3: Left Profile'}
                      {captureStep === 'right' && 'Step 3/3: Right Profile'}
                    </span>

                    {/* Camera Feed */}
                    <div className="relative w-full h-56 bg-black rounded-xl overflow-hidden border border-white/5 flex items-center justify-center shadow-inner">
                      {!cameraError ? (
                        <Webcam
                          audio={false}
                          ref={webcamRef}
                          screenshotFormat="image/jpeg"
                          onUserMediaError={() => setCameraError(true)}
                          className="w-full h-full object-cover transform -scale-x-100"
                        />
                      ) : (
                        <div className="text-center text-slate-500 p-4">
                          <Camera className="w-8 h-8 mx-auto mb-2 text-slate-650" />
                          <p className="text-xs">Camera unavailable. Enable permissions to verify live face.</p>
                        </div>
                      )}

                      {/* Face Guide Overlays based on step */}
                      {captureStep === 'front' && (
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[160px] h-[200px] border-2 border-dashed border-blue-500/60 rounded-[50%/60%] pointer-events-none flex items-center justify-center z-10">
                          <span className="text-[9px] bg-blue-900/90 text-blue-200 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider whitespace-nowrap shadow-sm">Align Face in Center</span>
                        </div>
                      )}
                      {captureStep === 'left' && (
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[160px] h-[200px] border-2 border-dashed border-emerald-500/60 rounded-[50%/60%] pointer-events-none flex items-center justify-center z-10">
                          <div className="absolute left-3 w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
                          <span className="text-[9px] bg-emerald-900/90 text-emerald-200 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider whitespace-nowrap shadow-sm">Turn Face Left ◀</span>
                        </div>
                      )}
                      {captureStep === 'right' && (
                        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[160px] h-[200px] border-2 border-dashed border-purple-500/60 rounded-[50%/60%] pointer-events-none flex items-center justify-center z-10">
                          <div className="absolute right-3 w-2.5 h-2.5 bg-purple-500 rounded-full animate-ping" />
                          <span className="text-[9px] bg-purple-900/90 text-purple-200 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider whitespace-nowrap shadow-sm">Turn Face Right ▶</span>
                        </div>
                      )}
                    </div>

                    <div className="mt-3 px-3 py-2 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-200 text-xs font-semibold">
                      {captureStatus}
                    </div>

                    {/* Step Action & Cancel buttons */}
                    <div className="flex gap-2 w-full mt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCameraActive(false);
                          setCaptureStep('done');
                          setCaptureStatus('Face capture cancelled.');
                        }}
                        className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!webcamRef.current) {
                            setCaptureStatus('Camera unavailable.');
                            return;
                          }
                          const screenshot = webcamRef.current.getScreenshot();
                          if (!screenshot) {
                            setCaptureStatus('Unable to capture face.');
                            return;
                          }

                          if (captureStep === 'front') {
                            setCapturedImages(prev => ({ ...prev, front: screenshot }));
                            setCaptureStep('left');
                          } else if (captureStep === 'left') {
                            setCapturedImages(prev => ({ ...prev, left: screenshot }));
                            setCaptureStep('right');
                          } else if (captureStep === 'right') {
                            setCapturedImages(prev => ({ ...prev, right: screenshot }));
                            setCaptureStep('done');
                            setIsCameraActive(false);
                          }
                        }}
                        className="flex-grow py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {captureStep === 'front' && 'Capture Front Face'}
                        {captureStep === 'left' && 'Capture Left Profile'}
                        {captureStep === 'right' && 'Capture Right Profile'}
                      </button>
                    </div>

                  </div>
                )}
              </div>

              {/* Form Buttons */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  disabled={submitting}
                  className="px-4 py-2 border border-slate-200 rounded-xl text-slate-500 font-semibold text-sm hover:bg-slate-50 hover:text-slate-700 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Cancel Enrollment
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl transition-all shadow-md shadow-blue-500/10 active:scale-95 flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>{editingEmp ? 'Save Changes' : 'Register Profile'}</span>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
