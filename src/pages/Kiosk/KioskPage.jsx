import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Webcam from 'react-webcam';
import { useAttendance } from '../../context/AttendanceContext';
import {
  ShieldCheck, Clock, ArrowLeft, Camera, RefreshCw,
  CheckCircle2, XCircle, LogOut, ArrowRight, CornerDownRight, User
} from 'lucide-react';

export default function KioskPage() {
  const navigate = useNavigate();
  const { employees, recordCheckIn, recordCheckOut } = useAttendance();
  const [todayStatus, setTodayStatus] = useState({ HasCheckIn: false, HasCheckOut: false, CheckInTime: null, CheckOutTime: null });

  // States
  const [time, setTime] = useState(new Date());
  const [kioskStep, setKioskStep] = useState('id_input'); // 'id_input' | 'camera' | 'verifying' | 'result'
  const [empId, setEmpId] = useState('');
  const [matchedEmployee, setMatchedEmployee] = useState(null);
  const [cameraError, setCameraError] = useState(false);
  const [scanImage, setScanImage] = useState(null);
  const [confidenceScore, setConfidenceScore] = useState('98.9%');
  const [kioskFeedback, setKioskFeedback] = useState(null); // { success: true, message: '' }
  const [scanErrorMessage, setScanErrorMessage] = useState(null);
  const [scanFailure, setScanFailure] = useState(false);
  const [idError, setIdError] = useState(null);
  const [verifyingId, setVerifyingId] = useState(false);
  const [scanStatus, setScanStatus] = useState('Position your face...');
  const scanTimerRef = useRef(null);

  const [attendanceType, setAttendanceType] = useState('IN'); // 'IN' | 'OUT'
  const [successCountdown, setSuccessCountdown] = useState(5);
  const [countdownTimerId, setCountdownTimerId] = useState(null);
  const webcamRef = useRef(null);

  // Digital clock update
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const formattedDate = time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  // Keypad actions for Kiosk typing
  const handleKeypadPress = (val) => {
    if (val === 'CLEAR') {
      setEmpId('');
    } else if (val === 'BACK') {
      setEmpId(prev => prev.slice(0, -1));
    } else {
      setEmpId(prev => prev + val);
    }
  };

  // Helper to convert base64 image from react-webcam to Blob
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

  const handleIdSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!empId) return;

    setVerifyingId(true);
    setIdError(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/employees/${empId.toUpperCase()}`);

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Employee ID not found. Please try again.");
        }
        const err = await response.json();
        throw new Error(err.detail || "Verification failed.");
      }

      const data = await response.json();
      if (!data.IsActive) {
        throw new Error("This employee profile is currently inactive.");
      }
      if (!data.HasFaceEncoding) {
        throw new Error("No face template registered for this ID. Please contact Admin.");
      }

      setMatchedEmployee(data);
      setKioskStep('camera');
    } catch (err) {
      setIdError(err.message);
    } finally {
      setVerifyingId(false);
    }
  };

  const handleScanAgain = () => {
    setScanFailure(false);
    setScanErrorMessage(null);
    setScanStatus('Position your face...');
    setScanImage(null);
    setKioskStep('camera');
  };

  // Automatic scanning function
  const startLiveScanning = useCallback(() => {
    if (kioskStep !== 'camera') return;

    const performScan = async () => {
      if (!webcamRef.current) {
        scanTimerRef.current = setTimeout(performScan, 500);
        return;
      }

      const screenshot = webcamRef.current.getScreenshot();
      if (!screenshot) {
        setScanStatus('Waiting for camera feed...');
        scanTimerRef.current = setTimeout(performScan, 1000);
        return;
      }

      setScanStatus('Matching biometrics...');
      const selfieBlob = base64ToBlob(screenshot);

      try {
        const formData = new FormData();
        formData.append('EmployeeId', empId.toUpperCase());
        formData.append('CapturedImage', selfieBlob, 'face.jpg');

        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/face/verify`, {
          method: 'POST',
          body: formData
        });

        if (!response.ok) {
          const errData = await response.json().catch(() => null);
          const errorMessage = errData?.detail || 'Unable to verify face. Please scan again.';
          setScanStatus('Scan failed.');
          setScanErrorMessage(errorMessage);
          setScanFailure(true);
          setScanImage(screenshot);
          setKioskStep('result');
          return;
        }

        const data = await response.json();
        if (data.Verified) {
          setMatchedEmployee(data.Employee);
          setConfidenceScore(`${(data.SimilarityScore * 100).toFixed(1)}%`);
          setScanImage(screenshot);
          setKioskStep('result');
        } else {
          const mismatchText = data.SimilarityScore != null
            ? `Face mismatch (${(data.SimilarityScore * 100).toFixed(1)}%). Please scan again.`
            : 'Face mismatch. Please scan again.';
          setScanStatus('Scan mismatch detected.');
          setScanErrorMessage(mismatchText);
          setScanFailure(true);
          setScanImage(screenshot);
          setKioskStep('result');
        }
      } catch (e) {
        setScanStatus('Scan failed.');
        setScanErrorMessage('Unable to scan face. Please make sure your face is visible and try again.');
        setScanFailure(true);
        setScanImage(screenshot);
        setKioskStep('result');
      }
    };

    performScan();
  }, [kioskStep, empId]);

  useEffect(() => {
    if (kioskStep === 'camera') {
      setScanStatus('Starting scanner...');
      startLiveScanning();
    } else {
      if (scanTimerRef.current) {
        clearTimeout(scanTimerRef.current);
        scanTimerRef.current = null;
      }
    }

    return () => {
      if (scanTimerRef.current) {
        clearTimeout(scanTimerRef.current);
      }
    };
  }, [kioskStep, startLiveScanning]);

  // When a matched employee is available (after verification), fetch today's attendance status
  useEffect(() => {
    const fetchStatus = async () => {
      if (!matchedEmployee) return;
      try {
        const id = matchedEmployee.EmployeeId || matchedEmployee.EmployeeId || matchedEmployee.EmployeeId;
        const resp = await fetch(`${import.meta.env.VITE_API_BASE_URL}/attendance/status/${id}`);
        if (!resp.ok) return;
        const data = await resp.json();
        setTodayStatus(data);
      } catch (e) {
        // ignore
      }
    };

    if (matchedEmployee) {
      fetchStatus();
    }
  }, [matchedEmployee, kioskStep]);

  const handleKioskAction = async (type) => {
    setLoading(true);
    let selfieBlob = null;

    if (scanImage && scanImage !== 'simulated-photo') {
      selfieBlob = base64ToBlob(scanImage);
    } else {
      selfieBlob = new Blob([new Uint8Array([255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1])], { type: 'image/jpeg' });
    }

    let lat = null, lon = null;
    // Attempt HTML5 geolocation check
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          lat = position.coords.latitude;
          lon = position.coords.longitude;
          await executeAction(type, selfieBlob, lat, lon);
        },
        async () => {
          await executeAction(type, selfieBlob, null, null);
        }
      );
    } else {
      await executeAction(type, selfieBlob, null, null);
    }
  };

  const [loading, setLoading] = useState(false);

  const executeAction = async (type, selfieBlob, lat, lon) => {
    let res;
    const empIdToRecord = matchedEmployee.EmployeeId || matchedEmployee.id;
    if (type === 'IN') {
      res = await recordCheckIn(empIdToRecord, selfieBlob, lat, lon);
    } else {
      res = await recordCheckOut(empIdToRecord, selfieBlob, lat, lon);
    }

    setLoading(false);
    setKioskFeedback({
      success: res.success,
      message: res.message
    });

    if (res.success) {
      setSuccessCountdown(5);
      const timer = setInterval(() => {
        setSuccessCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            resetKiosk();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      setCountdownTimerId(timer);
    } else {
      setTimeout(() => {
        resetKiosk();
      }, 5000);
    }
  };

  const resetKiosk = () => {
    if (scanTimerRef.current) {
      clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (countdownTimerId) {
      clearInterval(countdownTimerId);
      setCountdownTimerId(null);
    }
    setKioskStep('id_input');
    setEmpId('');
    setMatchedEmployee(null);
    setScanImage(null);
    setKioskFeedback(null);
    setScanErrorMessage(null);
    setScanFailure(false);
    setCameraError(false);
    setIdError(null);
    setVerifyingId(false);
    setScanStatus('Position your face...');
    setAttendanceType('IN');
    setSuccessCountdown(5);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 relative overflow-hidden font-sans select-none">

      {/* Background neon ambient glows */}
      <div className="absolute top-[-30%] left-[-20%] w-[70%] h-[70%] rounded-full bg-blue-500/10 blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-30%] right-[-20%] w-[70%] h-[70%] rounded-full bg-emerald-500/10 blur-[150px] pointer-events-none" />

      {/* Top Header info */}
      <header className="flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title="Back to Suite"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-sm block">AND SECURE</span>
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wide">Terminal Kiosk v4</span>
            </div>
          </div>
        </div>

        {/* Real-time Clock readout */}
        <div className="text-right">
          <p className="text-lg font-black tracking-widest text-slate-200">{formattedTime}</p>
          <p className="text-[10px] uppercase font-bold text-slate-450 tracking-wider mt-0.5">{formattedDate}</p>
        </div>
      </header>

      {/* Centered glass machine card */}
      <main className="flex-1 flex items-center justify-center py-8 z-10 w-full">
        <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 shadow-2xl rounded-3xl p-8 max-w-lg w-full min-h-[460px] flex flex-col justify-between relative">

          {/* STEP 1: ID INPUT & WELCOME */}
          {kioskStep === 'id_input' && (
            <div className="flex-1 flex flex-col justify-center space-y-6">
              <div className="text-center space-y-2">
                <h2 className="text-xl font-black text-slate-100 uppercase tracking-wider text-glow-blue">Lobby Authentication</h2>
                <p className="text-xs text-slate-400">Position yourself near scanner and enter your ID key</p>
              </div>

              {/* ID Display Screen */}
              <form onSubmit={handleIdSubmit} className="space-y-4">
                <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
                  <div className="w-full">
                    <input
                      type="text"
                      value={empId}
                      disabled={verifyingId}
                      onChange={(e) => setEmpId(e.target.value.toUpperCase())}
                      placeholder="ENTER EMPLOYEE ID"
                      className="bg-transparent border-none w-full text-center text-xl font-extrabold tracking-widest text-blue-400 focus:outline-none placeholder:text-slate-650 disabled:opacity-50"
                    />
                  </div>
                  {empId && (
                    <button
                      type="submit"
                      disabled={verifyingId}
                      className="bg-blue-600 hover:bg-blue-700 p-2.5 rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50 cursor-pointer"
                    >
                      {verifyingId ? (
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-white" />
                      )}
                    </button>
                  )}
                </div>
                {idError && (
                  <div className="bg-rose-500/10 border border-rose-500/20 text-rose-450 px-4 py-2.5 rounded-xl text-xs font-semibold text-center flex items-center justify-center gap-2 animate-in shake duration-200">
                    <XCircle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
                    <span>{idError}</span>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* STEP 2: CAMERA VIEWPORT */}
          {kioskStep === 'camera' && (
            <div className="flex-1 flex flex-col items-center justify-center space-y-6">
              <div className="text-center">
                <h3 className="font-extrabold text-slate-100 text-base uppercase tracking-wide">Position face in guide circle</h3>
                <p className="text-xs text-slate-405 mt-1">Liveness analysis is processing...</p>
              </div>

              {/* Camera Frame */}
              <div className="relative w-72 h-96 bg-slate-950 overflow-hidden border-2 border-white/10 ring-4 ring-white/5 flex items-center justify-center shadow-inner" style={{borderRadius: '50% 50% 45% 45%'}}>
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
                    <p className="text-xs">Camera unavailable. Simulating scan.</p>
                  </div>
                )}

                {/* Facial overlay guide - eye sockets */}
                <div className="absolute top-20 left-8 w-12 h-12 border-2 border-emerald-500/30 rounded-full pointer-events-none" />
                <div className="absolute top-20 right-8 w-12 h-12 border-2 border-emerald-500/30 rounded-full pointer-events-none" />
                
                {/* Facial overlay guide - face outline */}
                <div className="absolute inset-y-6 inset-x-8 border-2 border-emerald-500/25 pointer-events-none flex items-center justify-center" style={{borderRadius: '50% 50% 45% 45%'}}>
                  <span className="w-3 h-3 bg-emerald-500 rounded-full animate-ping" />
                </div>
              </div>

              {/* Live Scan Status Bar */}
              <div className="text-center bg-slate-950/40 py-2.5 px-4 rounded-xl border border-white/5 w-full">
                <p className="text-xs font-mono text-emerald-450 flex items-center justify-center gap-2">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  {scanStatus}
                </p>
              </div>

              <div className="w-full">
                <button
                  onClick={resetKiosk}
                  className="w-full py-3 border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white rounded-xl text-sm font-semibold transition-all cursor-pointer"
                >
                  Cancel Scan
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: SCANNING / VERIFYING */}
          {kioskStep === 'verifying' && (
            <div className="flex-1 flex flex-col items-center justify-center space-y-6">
              <div className="relative w-64 h-48 bg-slate-950 rounded-2xl overflow-hidden border border-white/10">
                {scanImage === 'simulated-photo' ? (
                  matchedEmployee?.FaceImagePath ? (
                    <img
                      src={`${import.meta.env.VITE_UPLOADS_URL}/employee_faces/${matchedEmployee.FaceImagePath}`}
                      alt="Verifying..."
                      className="w-full h-full object-cover opacity-50"
                    />
                  ) : (
                    <div className="w-full h-full bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 opacity-50">
                      <User className="w-16 h-16 stroke-[1.5]" />
                    </div>
                  )
                ) : (
                  <img src={scanImage} alt="Captured..." className="w-full h-full object-cover opacity-50 transform -scale-x-100" />
                )}
                {/* Scanner bar line */}
                <div className="scanner-line" />
              </div>

              <div className="text-center space-y-2">
                <div className="flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />
                  <h3 className="font-bold text-slate-100 text-base uppercase tracking-wider">Matching Biometrics</h3>
                </div>
                <p className="text-xs text-slate-500 font-mono">Running vector Euclidean match models...</p>
              </div>
            </div>
          )}

          {/* STEP 4: VERIFICATION RESULT DETAILS */}
          {kioskStep === 'result' && (
            <div className="flex-1 flex flex-col justify-between space-y-6">

              {/* Feedback Alert header */}
              {!kioskFeedback && !scanFailure && (
                <div className="text-center">
                  <div className="bg-emerald-500/10 text-emerald-400 p-2.5 rounded-full inline-block border border-emerald-500/20 mb-2">
                    <ShieldCheck className="w-6 h-6 animate-pulse" />
                  </div>
                  <h3 className="font-extrabold text-slate-100 text-lg uppercase tracking-wide">Identity Matches</h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-semibold">Biometric verification success</p>
                </div>
              )}

              {/* Employee profile panel */}
              {!kioskFeedback && !scanFailure && (
                <div className="bg-white/5 border border-white/5 rounded-2xl p-4 flex items-center gap-4">
                  {matchedEmployee?.FaceImagePath ? (
                    <img
                      src={`${import.meta.env.VITE_UPLOADS_URL}/employee_faces/${matchedEmployee.FaceImagePath}`}
                      alt={matchedEmployee?.FullName}
                      className="w-14 h-14 rounded-xl object-cover border border-white/10"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 shrink-0">
                      <User className="w-6 h-6 stroke-[1.5]" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-slate-100 text-sm truncate">{matchedEmployee?.FullName}</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-[9px] block font-bold text-slate-500 uppercase tracking-wide">Confidence</span>
                    <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                      {confidenceScore}
                    </span>
                  </div>
                </div>
              )}

              {/* Attendance Type Selector */}
              {!kioskFeedback && (
                <div className="space-y-3">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block tracking-wider">Select Attendance Mode</span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setAttendanceType('IN')}
                      className={`py-3.5 rounded-xl border font-bold text-sm flex flex-col items-center justify-center transition-all cursor-pointer ${
                        attendanceType === 'IN'
                          ? 'bg-blue-600/10 border-blue-500 text-blue-405 shadow-md shadow-blue-500/5'
                          : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-400'
                      }`}
                      disabled={todayStatus.HasCheckIn}
                      title={todayStatus.HasCheckIn ? `Already checked in today at ${todayStatus.CheckInTime}` : ''}
                    >
                      <span>Check In</span>
                      <span className="text-[8px] opacity-60 uppercase font-bold mt-0.5">Office Entry</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAttendanceType('OUT')}
                      className={`py-3.5 rounded-xl border font-bold text-sm flex flex-col items-center justify-center transition-all cursor-pointer ${
                        attendanceType === 'OUT'
                          ? 'bg-emerald-600/10 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/5'
                          : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-400'
                      }`}
                      disabled={!todayStatus.HasCheckIn || todayStatus.HasCheckOut}
                      title={!todayStatus.HasCheckIn ? 'You must check in before checking out' : (todayStatus.HasCheckOut ? `Already checked out today at ${todayStatus.CheckOutTime}` : '')}
                    >
                      <span>Check Out</span>
                      <span className="text-[8px] opacity-60 uppercase font-bold mt-0.5">Office Exit</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Scan failure state */}
              {scanFailure && (
                <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6 py-4 animate-in fade-in zoom-in duration-300">
                  <div className="p-4 rounded-full border bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-rose-500/5 shadow-lg">
                    <XCircle className="w-12 h-12 text-rose-500 animate-bounce" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-100 text-lg uppercase tracking-wider">Face Verification Failed</h3>
                    <p className="text-xs text-slate-350 max-w-xs leading-relaxed font-semibold">
                      {scanErrorMessage || 'Unable to verify the face. Please try again.'}
                    </p>
                  </div>
                  <div className="w-full space-y-3 pt-2">
                    <button
                      onClick={handleScanAgain}
                      className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white font-extrabold text-sm rounded-xl transition-all shadow-lg shadow-blue-500/10 active:scale-95"
                    >
                      Scan Again
                    </button>
                    <button
                      onClick={resetKiosk}
                      className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-350 font-bold text-xs rounded-xl transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {!scanFailure && !kioskFeedback ? (
                <div className="space-y-3 pt-2">
                  <button
                    onClick={() => handleKioskAction(attendanceType)}
                    disabled={loading || (attendanceType === 'IN' && todayStatus.HasCheckIn) || (attendanceType === 'OUT' && (!todayStatus.HasCheckIn || todayStatus.HasCheckOut))}
                    className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white font-extrabold text-sm rounded-xl transition-all shadow-lg shadow-blue-500/10 active:scale-95 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>Logging Attendance...</span>
                      </>
                    ) : (
                      <span>Mark Attendance</span>
                    )}
                  </button>
                  <button
                    onClick={resetKiosk}
                    className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-350 font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : null}

              {!scanFailure && kioskFeedback && (
                <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6 py-4 animate-in fade-in zoom-in duration-300">
                  <div className={`p-4 rounded-full border shadow-lg ${
                    kioskFeedback.success 
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-emerald-500/5' 
                      : 'bg-rose-500/10 text-rose-400 border-rose-500/20 shadow-rose-500/5'
                  }`}>
                    {kioskFeedback.success ? (
                      <CheckCircle2 className="w-12 h-12 text-emerald-500 animate-bounce" />
                    ) : (
                      <XCircle className="w-12 h-12 text-rose-500 animate-bounce" />
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="font-extrabold text-slate-100 text-lg uppercase tracking-wider">
                      {kioskFeedback.success ? 'Attendance Logged!' : 'Action Failed'}
                    </h3>
                    <p className="text-xs text-slate-350 max-w-xs leading-relaxed font-semibold">
                      {kioskFeedback.message}
                    </p>
                  </div>

                  <div className="bg-slate-950/40 py-2 px-4 rounded-xl border border-white/5 text-slate-500 text-[10px] font-mono">
                    Returning to scanner in <span className="text-blue-400 font-bold">{successCountdown}s</span>
                  </div>
                </div>
              )}

            </div>
          )}
        </div>
      </main>

      {/* Bottom info banner */}
      <footer className="text-center text-xs text-slate-500 z-10 border-t border-white/5 pt-4">
        <p>AND Biometric Network • Licensed for {employees.length} Active Users</p>
        <p className="mt-1">For safety, stand within 1 meter of the scanning webcam lens.</p>
      </footer>

    </div>
  );
}
