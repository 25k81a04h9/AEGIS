import React, { useState, useEffect, useRef } from 'react';
import { 
  Smartphone, Battery, Wifi, ShieldAlert, Cpu, 
  Settings, Key, Fingerprint, RefreshCw, AlertTriangle, 
  CheckCircle, Database, Bell, BarChart2, Shield, 
  Flame, Wind, Droplet, User, HelpCircle, Activity,
  Info, History, Gauge, Sliders, PlayCircle
} from 'lucide-react';
import { AegisStatus, SimulationType, NotificationItem, MetricLog } from '../types';
import { playRelayClick, playAlarmBeep, playNotificationChime } from '../utils/audio';

interface AegisConnectAppProps {
  deviceStatus: AegisStatus;
  riskLevel: number;
  metrics: {
    gas: number;
    temp: number;
    voltage: number;
    current: number;
    battery: number;
  };
  activeSimulation: SimulationType | null;
  notifications: NotificationItem[];
  metricHistory: MetricLog[];
  onTriggerSelfTest?: () => void;
}

export default function AegisConnectApp({
  deviceStatus,
  riskLevel,
  metrics,
  activeSimulation,
  notifications,
  metricHistory,
  onTriggerSelfTest
}: AegisConnectAppProps) {
  const [activeTab, setActiveTab] = useState<'home' | 'graphs' | 'alerts' | 'health' | 'settings' | 'history'>('home');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isScanningFingerprint, setIsScanningFingerprint] = useState(false);
  const [loginEmail, setLoginEmail] = useState('srava.chitrada86@gmail.com');
  const [loginPass, setLoginPass] = useState('••••••••••••');
  
  // App states
  const [alarmVolume, setAlarmVolume] = useState(85);
  const [gasThreshold, setGasThreshold] = useState(40);
  const [tempThreshold, setTempThreshold] = useState(55);
  const [isTestingBMS, setIsTestingBMS] = useState(false);
  const [testLog, setTestLog] = useState<string[]>([]);
  const [isMonthlyTesting, setIsMonthlyTesting] = useState(false);

  // E2EE States
  const [e2eeStatus, setE2eeStatus] = useState<{
    configured: boolean;
    algorithm: string;
    macAlgorithm: string;
    keySource: string;
    keyPreview: string;
  } | null>(null);
  const [encryptionResult, setEncryptionResult] = useState<{
    ciphertext: string;
    iv: string;
    hmac: string;
    algorithm: string;
    integrity: string;
  } | null>(null);
  const [isEncrypting, setIsEncrypting] = useState(false);

  useEffect(() => {
    fetch('/api/e2ee/status')
      .then(res => res.json())
      .then(data => setE2eeStatus(data))
      .catch(err => console.error("Error loading encryption status", err));
  }, [activeTab]);

  const handleTestEncryption = async () => {
    playRelayClick();
    setIsEncrypting(true);
    try {
      const payload = {
        device_id: "AEGIS-CORE-S3",
        risk_percentage: riskLevel,
        metrics: {
          gas_vol: metrics.gas,
          ambient_temp: metrics.temp,
          backup_voltage: metrics.voltage,
        },
        timestamp_utc: new Date().toISOString()
      };
      
      const res = await fetch('/api/e2ee/encrypt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ payload })
      });
      if (res.ok) {
        const data = await res.json();
        setEncryptionResult(data);
        playNotificationChime();
      }
    } catch (err) {
      console.error("Encryption run failed", err);
    } finally {
      setIsEncrypting(false);
    }
  };

  // Trigger login biometric authentication sequence
  const handleFingerprintLogin = () => {
    setIsScanningFingerprint(true);
    playAlarmBeep(600, 0.08);
    
    setTimeout(() => {
      setIsScanningFingerprint(false);
      setIsLoggedIn(true);
      playNotificationChime();
    }, 1500);
  };

  const handleManualLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggedIn(true);
    playNotificationChime();
  };

  // Run monthly diagnostic test
  const runMonthlyDiagnostic = () => {
    if (isMonthlyTesting) return;
    setIsMonthlyTesting(true);
    setTestLog(['[INIT] Commencing complete physical audit...', 'Checking power rails... OK']);
    playRelayClick();

    setTimeout(() => {
      setTestLog(prev => [...prev, 'Auditing Lithium backup capacity... 100%']);
      playRelayClick();
    }, 800);

    setTimeout(() => {
      setTestLog(prev => [...prev, 'Testing high-torque motor driver lines... OK']);
      playAlarmBeep(1200, 0.05);
    }, 1600);

    setTimeout(() => {
      setTestLog(prev => [...prev, 'Self-calibrating MQ2 and smoke sensors... OK']);
      playRelayClick();
    }, 2400);

    setTimeout(() => {
      setTestLog(prev => [...prev, 'All systems 100% healthy. Mission ready.']);
      setIsMonthlyTesting(false);
      playNotificationChime();
    }, 3200);
  };

  // Status Styling for Mobile Badge
  const getStatusBadge = () => {
    switch (deviceStatus) {
      case 'SAFE':
        return {
          bg: 'bg-emerald-950/50 border-emerald-800/80',
          text: 'text-emerald-400',
          label: 'SECURED & SHIELDED'
        };
      case 'ANALYZING':
        return {
          bg: 'bg-amber-950/50 border-amber-800/80',
          text: 'text-amber-400',
          label: 'CORRELATING INPUTS'
        };
      case 'WARNING':
      case 'CRITICAL':
        return {
          bg: 'bg-red-950/50 border-red-800/80',
          text: 'text-red-400 font-bold',
          label: 'ACTIVE EMERGENCY'
        };
      default:
        return {
          bg: 'bg-slate-900 border-slate-800',
          text: 'text-slate-400',
          label: 'SYSTEM ONLINE'
        };
    }
  };

  const statusBadge = getStatusBadge();

  return (
    <div id="aegis-connect-app-frame" className="relative mx-auto w-[330px] h-[670px] rounded-[50px] bg-white/5 border-[8px] border-white/20 shadow-2xl backdrop-blur-3xl overflow-hidden flex flex-col justify-between shadow-black/40">
      {/* Phone Notch / Dynamic Island */}
      <div className="absolute top-2 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-white/10 border border-white/10 rounded-full z-50 flex items-center justify-between px-3 backdrop-blur-md">
        <div className="w-2.5 h-2.5 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center">
          <div className="w-1 h-1 rounded-full bg-blue-900" />
        </div>
        <div className="w-12 h-1.5 bg-slate-950 rounded-full" />
        <div className="w-2 h-2 rounded-full bg-slate-950" />
      </div>

      {/* Top Status Bar */}
      <div className="pt-8 px-5 pb-2 bg-white/5 border-b border-white/5 flex justify-between items-center text-slate-300 text-[10px] font-mono z-40 backdrop-blur-md">
        <span>09:41</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[8px] font-mono font-bold tracking-tighter text-emerald-400">5G SECURE</span>
          <Wifi className="w-3.5 h-3.5 text-slate-400" />
          <div className="flex items-center gap-0.5">
            <Battery className="w-4 h-4 text-emerald-400" />
            <span className="text-[9px] text-emerald-400">100%</span>
          </div>
        </div>
      </div>

      {/* MAIN SCREEN AREA (With scrolling depending on views) */}
      <div className="flex-1 bg-[#090e1a]/85 backdrop-blur-xl text-white overflow-y-auto px-4 py-3 select-none flex flex-col justify-between">
        {!isLoggedIn ? (
          /* LOGIN SCREEN */
          <div className="flex-1 flex flex-col justify-between py-6">
      <div className="flex flex-col items-center text-center mt-6">
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 shadow-lg relative backdrop-blur-md">
          <Shield className="w-8 h-8 text-aegis-cyan" />
          <div className="absolute inset-0 rounded-2xl bg-aegis-cyan/5 blur-md" />
        </div>
        <h1 className="text-lg font-display font-bold mt-4 tracking-wider text-white">AEGIS CONNECT</h1>
              <p className="text-[10px] text-slate-400 max-w-[200px] mt-1.5">
                Autonomous Security Protocol Authorization
              </p>
            </div>

            {/* Email Form */}
            <form onSubmit={handleManualLogin} className="space-y-3 px-2">
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-slate-400 uppercase">Authorized Operator ID</label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-slate-500">@</span>
                  <input 
                    type="email" 
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-slate-200 focus:outline-none focus:border-white/30 font-mono"
                    placeholder="operator@aegis.com"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-mono text-slate-400 uppercase">System Keycode</label>
                <div className="relative">
                  <Key className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                  <input 
                    type="password" 
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    required
                    className="w-full pl-8 pr-3 py-2 text-xs rounded-xl bg-white/5 border border-white/10 text-slate-200 focus:outline-none focus:border-white/30 font-mono"
                  />
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-2.5 text-xs font-bold rounded-xl bg-white/20 hover:bg-white/25 text-white border border-white/25 shadow-lg transition-all font-mono backdrop-blur-md"
              >
                AUTHORIZE SYSTEM ACCESS
              </button>
            </form>

            {/* Biometric Touch ID Login */}
            <div className="flex flex-col items-center mt-6">
              <button
                onClick={handleFingerprintLogin}
                disabled={isScanningFingerprint}
                className={`p-4 rounded-full border border-dashed transition-all duration-300 active:scale-95 ${
                  isScanningFingerprint 
                    ? 'border-aegis-cyan bg-slate-900 scale-105 shadow-lg shadow-aegis-cyan/25 animate-pulse' 
                    : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                }`}
              >
                <Fingerprint className={`w-9 h-9 ${isScanningFingerprint ? 'text-aegis-cyan' : 'text-slate-500'}`} />
              </button>
              <span className="text-[9px] font-mono text-slate-500 mt-2">
                {isScanningFingerprint ? 'READING BIOMETRICS...' : 'TAP FOR BIOMETRIC ENTRY'}
              </span>
            </div>
          </div>
        ) : (
          /* ACTIVE APP VIEWS */
          <div className="flex-1 flex flex-col justify-between">
            
            {/* View Header */}
            <div className="flex justify-between items-center pb-2.5 border-b border-slate-900">
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-5 bg-aegis-cyan rounded-full" />
                <h2 className="text-xs font-display font-bold tracking-wider uppercase">
                  {activeTab === 'home' && 'Live Dashboard'}
                  {activeTab === 'graphs' && 'Metric Analytics'}
                  {activeTab === 'alerts' && 'System Alerts'}
                  {activeTab === 'health' && 'Diagnostic Health'}
                  {activeTab === 'settings' && 'Calibration Settings'}
                  {activeTab === 'history' && 'Audit History'}
                </h2>
              </div>
              
              {/* Reset to Lock */}
              <button 
                onClick={() => { playRelayClick(); setIsLoggedIn(false); }} 
                className="text-[8px] font-mono bg-slate-900 border border-slate-800 hover:border-slate-700 px-2 py-0.5 rounded text-slate-500"
              >
                LOCK APP
              </button>
            </div>

            {/* Scrollable View Area */}
            <div className="flex-1 py-3 overflow-y-auto space-y-4">
              
              {/* HOME DASHBOARD VIEW */}
              {activeTab === 'home' && (
                <>
                  {/* Big Status Badge Card */}
                  <div className="p-4 rounded-2xl bg-gradient-to-b from-[#101726] to-[#0b0f1a] border border-slate-800 shadow-lg relative overflow-hidden flex flex-col items-center text-center">
                    <span className="text-[7px] font-mono text-slate-500 uppercase tracking-widest">CURRENT SECURITY STATUS</span>
                    <h3 className={`text-sm font-display font-black tracking-wide mt-1.5 ${statusBadge.text}`}>
                      {deviceStatus === 'SAFE' && 'SYSTEM UNCOMPROMISED'}
                      {deviceStatus === 'ANALYZING' && 'HAZARD ANALYSIS MODE'}
                      {deviceStatus === 'WARNING' && 'WARNING: DANGER ELEVATED'}
                      {deviceStatus === 'CRITICAL' && 'ALERT: HAZARD DETECTED'}
                    </h3>
                    <div className={`mt-2.5 px-3 py-1 rounded-full border text-[8px] font-mono tracking-wider ${statusBadge.bg} ${statusBadge.text}`}>
                      {statusBadge.label}
                    </div>

                    {/* Circular Risk Index gauge */}
                    <div className="relative mt-4 w-28 h-28 flex flex-col items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="56" cy="56" r="44" stroke="#111827" strokeWidth="6" fill="transparent" />
                        <circle 
                          cx="56" 
                          cy="56" 
                          r="44" 
                          stroke={deviceStatus === 'SAFE' ? '#10b981' : deviceStatus === 'ANALYZING' ? '#f59e0b' : '#ef4444'} 
                          strokeWidth="6" 
                          fill="transparent" 
                          strokeDasharray={2 * Math.PI * 44}
                          strokeDashoffset={2 * Math.PI * 44 * (1 - riskLevel / 100)}
                          className="transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-xl font-display font-black tracking-tighter">
                          {riskLevel}%
                        </span>
                        <span className="text-[7px] font-mono text-slate-500">AI RISK INDEX</span>
                      </div>
                    </div>
                  </div>

                  {/* Operational Metrics Grid */}
                  <div className="grid grid-cols-2 gap-2.5 font-mono">
                    <div className="p-3 bg-slate-900/60 border border-slate-900 rounded-xl">
                      <span className="text-[7px] text-slate-500">LPG GAS LEVEL</span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className={`text-xs font-bold ${metrics.gas > 40 ? 'text-red-400 font-extrabold animate-pulse' : 'text-white'}`}>
                          {metrics.gas.toFixed(1)}%
                        </span>
                        <span className="text-[7px] text-slate-500">vol</span>
                      </div>
                    </div>
                    <div className="p-3 bg-slate-900/60 border border-slate-900 rounded-xl">
                      <span className="text-[7px] text-slate-500">TEMPERATURE</span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className="text-xs font-bold text-white">
                          {metrics.temp.toFixed(1)}°C
                        </span>
                        <span className="text-[7px] text-slate-500">ambient</span>
                      </div>
                    </div>
                    <div className="p-3 bg-slate-900/60 border border-slate-900 rounded-xl">
                      <span className="text-[7px] text-slate-500">GRID VOLTAGE</span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className="text-xs font-bold text-white">
                          {metrics.voltage.toFixed(0)}V
                        </span>
                        <span className="text-[7px] text-slate-500">rms</span>
                      </div>
                    </div>
                    <div className="p-3 bg-slate-900/60 border border-slate-900 rounded-xl">
                      <span className="text-[7px] text-slate-500">CURRENT DRAW</span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span className="text-xs font-bold text-white">
                          {metrics.current.toFixed(2)}A
                        </span>
                        <span className="text-[7px] text-slate-500">load</span>
                      </div>
                    </div>
                  </div>

                  {/* Connected hardware indicators */}
                  <div className="p-3 rounded-xl bg-slate-900/40 border border-slate-900 space-y-2">
                    <div className="flex justify-between items-center text-[8px] font-mono">
                      <span className="text-slate-500 uppercase">Physical Hardware Node</span>
                      <span className="text-emerald-400 font-bold">LINKED</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[8px] font-mono text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Backup Power: {metrics.battery}%</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Signal Quality: Excellent</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* GRAPHS VIEW */}
              {activeTab === 'graphs' && (
                <div className="space-y-4">
                  <p className="text-[10px] text-slate-400 font-mono leading-relaxed">
                    Live chronological sensor stream. Monitored directly from edge hardware terminals without cloud delays.
                  </p>

                  {/* LPG Gas Graph */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-900">
                    <div className="flex justify-between items-center mb-1.5 text-[9px] font-mono">
                      <span className="text-slate-400">LPG GAS CONCENTRATION</span>
                      <span className="text-aegis-cyan font-bold">{metrics.gas.toFixed(1)}%</span>
                    </div>
                    <div className="h-16 flex items-end gap-[3px] pt-2">
                      {metricHistory.map((item, idx) => (
                        <div 
                          key={idx} 
                          className={`flex-1 rounded-sm transition-all duration-300 ${
                            item.gas > 40 
                              ? 'bg-red-500 shadow-[0_0_4px_rgba(239,68,68,0.5)]' 
                              : item.gas > 15 
                                ? 'bg-amber-500' 
                                : 'bg-emerald-500/80'
                          }`}
                          style={{ height: `${Math.max(item.gas * 1.4, 4)}%` }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Temperature Graph */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-900">
                    <div className="flex justify-between items-center mb-1.5 text-[9px] font-mono">
                      <span className="text-slate-400">TEMPERATURE STREAM (°C)</span>
                      <span className="text-amber-500 font-bold">{metrics.temp.toFixed(1)}°C</span>
                    </div>
                    <div className="h-16 flex items-end gap-[3px] pt-2">
                      {metricHistory.map((item, idx) => (
                        <div 
                          key={idx} 
                          className="flex-1 rounded-sm bg-gradient-to-t from-amber-600 to-amber-400"
                          style={{ height: `${Math.max(item.temp * 1.2, 8)}%` }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Current / Voltage Oscilloscope */}
                  <div className="p-3 rounded-xl bg-slate-950 border border-slate-900">
                    <div className="flex justify-between items-center mb-1.5 text-[9px] font-mono">
                      <span className="text-slate-400">VOLTAGE OSCILLATION (AC)</span>
                      <span className="text-aegis-cyan font-bold">{metrics.voltage.toFixed(0)}V</span>
                    </div>
                    <div className="h-16 flex items-end gap-[3px] pt-2">
                      {metricHistory.map((item, idx) => {
                        // Normalize voltage (around 230V) to fit 16px to 64px height
                        const heightPct = Math.min(Math.max((item.voltage / 300) * 100, 15), 100);
                        return (
                          <div 
                            key={idx} 
                            className="flex-1 rounded-sm bg-aegis-cyan/50"
                            style={{ height: `${heightPct}%` }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* ALERTS VIEW */}
              {activeTab === 'alerts' && (
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                    <span>SECURITY BROADCUST QUEUE</span>
                    <span>{notifications.length} EVENTS</span>
                  </div>

                  {notifications.length === 0 ? (
                    <div className="p-6 text-center rounded-xl border border-dashed border-slate-900 bg-slate-950/20">
                      <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto opacity-50" />
                      <p className="text-[10px] text-slate-500 font-mono mt-2">Zero anomalous fault signatures recorded in active buffer logs.</p>
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <div 
                        key={item.id} 
                        className={`p-3.5 rounded-xl border flex gap-3 relative overflow-hidden bg-slate-950 ${
                          item.type === 'danger' 
                            ? 'border-red-950 shadow-sm shadow-red-950/30' 
                            : item.type === 'warning' 
                              ? 'border-amber-950 shadow-sm shadow-amber-950/30' 
                              : 'border-slate-800'
                        }`}
                      >
                        <div className="p-1.5 h-fit rounded-lg bg-slate-900 border border-slate-800">
                          {item.type === 'danger' && <ShieldAlert className="w-4 h-4 text-red-500" />}
                          {item.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                          {item.type === 'success' && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                          {item.type === 'info' && <Info className="w-4 h-4 text-blue-500" />}
                        </div>
                        
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-bold font-display text-white">{item.title}</span>
                            <span className="text-[7px] font-mono text-slate-600">{item.timestamp}</span>
                          </div>
                          <p className="text-[9px] font-mono text-slate-400 leading-relaxed">{item.subtitle}</p>
                          <div className="pt-1.5 flex gap-2 font-mono text-[7px] text-slate-500">
                            <span>ACTION STATUS:</span>
                            <span className={item.type === 'danger' ? 'text-red-400' : 'text-emerald-400'}>
                              {item.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* HEALTH DIAGNOSTIC VIEW */}
              {activeTab === 'health' && (
                <div className="space-y-4">
                  {/* Maintenance scheduler */}
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-900 space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <h4 className="text-xs font-display font-bold">Monthly Self-Test</h4>
                        <p className="text-[8px] font-mono text-slate-500">Triggers self-calibration loops and motorized relays</p>
                      </div>
                      <button
                        onClick={runMonthlyDiagnostic}
                        disabled={isMonthlyTesting}
                        className={`p-1.5 px-3 rounded-lg text-[9px] font-mono font-bold flex items-center gap-1.5 transition-all ${
                          isMonthlyTesting 
                            ? 'bg-slate-900 text-slate-500 cursor-not-allowed' 
                            : 'bg-aegis-cyan text-black hover:bg-white active:scale-95'
                        }`}
                      >
                        <RefreshCw className={`w-3 h-3 ${isMonthlyTesting ? 'animate-spin' : ''}`} />
                        <span>{isMonthlyTesting ? 'RUNNING' : 'COMMENCE'}</span>
                      </button>
                    </div>

                    {/* Test diagnostics feed output */}
                    {testLog.length > 0 && (
                      <div className="p-2.5 rounded bg-slate-900 border border-slate-950 font-mono text-[8px] text-slate-400 space-y-1 max-h-32 overflow-y-auto">
                        {testLog.map((logLine, idx) => (
                          <div key={idx} className="flex justify-between">
                            <span className="truncate">{logLine}</span>
                            <span className="text-aegis-cyan">✓</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Device health checkmarks list */}
                  <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-900 space-y-2.5">
                    <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">ANALOG HARDWARE NODES AUDIT</span>
                    {[
                      { name: 'Lithium backup cells voltage', status: 'Healthy (3S / 11.8V)', ok: true },
                      { name: 'MQ2 & MQ135 sensor loops', status: 'Calibrated (Clean air zero)', ok: true },
                      { name: 'Optical smoke chamber photodiode', status: 'Healthy', ok: true },
                      { name: 'Flame sensor infrared receptor', status: 'Healthy', ok: true },
                      { name: 'Solenoid motor driver H-Bridge', status: 'Healthy', ok: true },
                      { name: 'Opto-isolated 30A relays', status: 'Healthy', ok: true },
                      { name: 'FreeRTOS ESP32 firmware', status: 'v1.0.8a (Latest)', ok: true }
                    ].map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-[9px] font-mono pb-1.5 border-b border-slate-900/50 last:border-0 last:pb-0">
                        <span className="text-slate-400">{item.name}</span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[8px] text-slate-500">{item.status}</span>
                          <span className="text-emerald-500">●</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SETTINGS VIEW */}
              {activeTab === 'settings' && (
                <div className="space-y-4">
                  <p className="text-[9px] text-slate-400 font-mono">
                    Local system thresholds. Custom triggers are locked in flash storage for reliable offline decision-making.
                  </p>

                  {/* Sliders */}
                  <div className="space-y-3.5">
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-mono">
                        <span className="text-slate-400">ALARM SIREN VOLUME</span>
                        <span className="text-aegis-cyan font-bold">{alarmVolume} dB</span>
                      </div>
                      <input 
                        type="range" 
                        min="50" 
                        max="100" 
                        value={alarmVolume} 
                        onChange={(e) => { playRelayClick(); setAlarmVolume(Number(e.target.value)); }}
                        className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-aegis-cyan"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-mono">
                        <span className="text-slate-400">MQ2 GAS TRIGGER THRESHOLD</span>
                        <span className="text-amber-500 font-bold">{gasThreshold}% vol</span>
                      </div>
                      <input 
                        type="range" 
                        min="20" 
                        max="80" 
                        value={gasThreshold} 
                        onChange={(e) => { playRelayClick(); setGasThreshold(Number(e.target.value)); }}
                        className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[9px] font-mono">
                        <span className="text-slate-400">THERMAL CUTOFF THRESHOLD</span>
                        <span className="text-red-500 font-bold">{tempThreshold}°C</span>
                      </div>
                      <input 
                        type="range" 
                        min="40" 
                        max="80" 
                        value={tempThreshold} 
                        onChange={(e) => { playRelayClick(); setTempThreshold(Number(e.target.value)); }}
                        className="w-full h-1 bg-slate-900 rounded-lg appearance-none cursor-pointer accent-red-500"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-slate-900/40 border border-slate-900 rounded-xl space-y-1.5 font-mono text-[9px] text-slate-400">
                    <div className="flex justify-between">
                      <span>Wifi connection:</span>
                      <span className="text-slate-500">Aegis_Secure_Guest</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Bluetooth:</span>
                      <span className="text-slate-500">Pairing mode locked</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Mesh protocol:</span>
                      <span className="text-emerald-500">ESP-NOW active (Ch: 11)</span>
                    </div>
                  </div>

                  {/* End-to-End Encryption Hub */}
                  <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl space-y-2.5">
                    <div className="flex items-center gap-2">
                      <div className="p-1 rounded bg-slate-900 border border-slate-800 text-[#ff9d00]">
                        <Key className="w-3.5 h-3.5" />
                      </div>
                      <div className="text-left">
                        <h4 className="text-[10px] font-display font-bold uppercase tracking-wider text-white">🔒 Cryptographic Secure Link</h4>
                        <p className="text-[8px] font-mono text-slate-500">Real-time local end-to-end hardware encryption (E2EE)</p>
                      </div>
                    </div>

                    <div className="space-y-1 bg-slate-900/40 p-2.5 rounded border border-slate-900 font-mono text-[8.5px] text-slate-400 text-left">
                      <div className="flex justify-between">
                        <span>Cipher Spec:</span>
                        <span className="text-emerald-400 font-bold">{e2eeStatus?.algorithm || "AES-256-CBC"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>MAC Signer:</span>
                        <span className="text-emerald-400 font-bold">{e2eeStatus?.macAlgorithm || "HMAC-SHA256"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Active Master Key:</span>
                        <span className="text-white font-bold">{e2eeStatus?.keyPreview || "Unconfigured"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Key Authority:</span>
                        <span className="text-[#ff9d00] font-bold">{e2eeStatus?.keySource || "STANDALONE_OTP"}</span>
                      </div>
                      {!e2eeStatus?.configured && (
                        <div className="mt-1.5 pt-1.5 border-t border-slate-900 text-[8px] text-slate-500 leading-normal">
                          💡 You can configure your own custom E2EE master key by setting the <code className="text-slate-300">AEGIS_E2EE_KEY</code> secret in AI Studio's Settings &gt; Secrets menu.
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={handleTestEncryption}
                        disabled={isEncrypting}
                        className="flex-1 p-2 bg-gradient-to-r from-slate-900 to-slate-950 hover:from-slate-850 hover:to-slate-900 border border-slate-800 rounded-lg text-[9px] font-mono font-bold text-slate-300 transition-all flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer"
                      >
                        {isEncrypting ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#ff9d00]" />
                        ) : (
                          <Fingerprint className="w-3.5 h-3.5 text-[#ff9d00]" />
                        )}
                        <span>{isEncrypting ? "ENCRYPTING..." : "TEST ENCRYPTION RUN"}</span>
                      </button>
                    </div>

                    {/* Encryption test results */}
                    {encryptionResult && (
                      <div className="p-2.5 bg-[#030712] border border-slate-900 rounded font-mono text-[7.5px] space-y-1.5 text-left text-slate-400">
                        <div className="flex justify-between text-[8px] font-bold text-emerald-400 pb-1 border-b border-slate-900">
                          <span>✓ TELEMETRY FRAME SECURED</span>
                          <span>HMAC OK</span>
                        </div>
                        <div className="space-y-1">
                          <div>
                            <span className="text-slate-600 block">AES-256 CIPHERTEXT:</span>
                            <span className="text-slate-300 break-all select-all font-mono leading-none bg-slate-900/60 p-1 rounded block mt-0.5">{encryptionResult.ciphertext}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <span className="text-slate-600 block">IV VECTOR:</span>
                              <span className="text-slate-300 break-all bg-slate-900/60 p-1 rounded block mt-0.5 font-mono">{encryptionResult.iv}</span>
                            </div>
                            <div>
                              <span className="text-slate-600 block">INTEGRITY MAC:</span>
                              <span className="text-slate-300 break-all bg-slate-900/60 p-1 rounded block mt-0.5 font-mono">{encryptionResult.hmac}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* AUDIT LOGS HISTORY VIEW */}
              {activeTab === 'history' && (
                <div className="space-y-3">
                  <p className="text-[10px] text-slate-400 font-mono">
                    System chronological history buffer. Local non-volatile memory logs all protection sequences.
                  </p>

                  <div className="relative pl-4 border-l-2 border-slate-900 space-y-4 py-1">
                    <div className="relative">
                      <div className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-emerald-500" />
                      <span className="text-[8px] font-mono text-slate-500">TODAY - 08:14 PM</span>
                      <h4 className="text-[10px] font-display font-semibold text-white">Periodic Self-Diagnostic Successful</h4>
                      <p className="text-[8px] font-mono text-slate-500">Tested H-Bridge valves and 30A power interrupter contacts.</p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-aegis-cyan" />
                      <span className="text-[8px] font-mono text-slate-500">YESTERDAY - 03:45 AM</span>
                      <h4 className="text-[10px] font-display font-semibold text-white">AC Grid Power Transient Spike</h4>
                      <p className="text-[8px] font-mono text-slate-500">ZMPT101B detected 264V spike. Safe circuit isolation applied.</p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-[8px] font-mono text-slate-500">4 DAYS AGO - 11:20 AM</span>
                      <h4 className="text-[10px] font-display font-semibold text-red-400">Combustible Gas Leak Blocked</h4>
                      <p className="text-[8px] font-mono text-slate-500">Kitchen MQ2 sensor rose to 61%. Auto-shutoff closed motor valve.</p>
                    </div>

                    <div className="relative">
                      <div className="absolute -left-[21px] top-1 w-2 h-2 rounded-full bg-slate-700" />
                      <span className="text-[8px] font-mono text-slate-500">9 DAYS AGO - 09:00 AM</span>
                      <h4 className="text-[10px] font-display font-semibold text-slate-400">System Initialized</h4>
                      <p className="text-[8px] font-mono text-slate-500">Firmware loaded, sensor arrays balanced, battery pack 100% online.</p>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Bottom Smartphone App Navigation */}
            <div className="border-t border-white/5 pt-2 pb-1 grid grid-cols-6 gap-0.5 text-center text-[8px] font-mono text-slate-400">
              <button 
                onClick={() => { playRelayClick(); setActiveTab('home'); }} 
                className={`flex flex-col items-center gap-0.5 ${activeTab === 'home' ? 'text-aegis-cyan font-bold' : 'hover:text-slate-200'}`}
              >
                <Smartphone className="w-4 h-4" />
                <span>Home</span>
              </button>
              <button 
                onClick={() => { playRelayClick(); setActiveTab('graphs'); }} 
                className={`flex flex-col items-center gap-0.5 ${activeTab === 'graphs' ? 'text-aegis-cyan font-bold' : 'hover:text-slate-200'}`}
              >
                <BarChart2 className="w-4 h-4" />
                <span>Graphs</span>
              </button>
              <button 
                onClick={() => { playRelayClick(); setActiveTab('alerts'); }} 
                className={`flex flex-col items-center gap-0.5 ${activeTab === 'alerts' ? 'text-aegis-cyan font-bold' : 'hover:text-slate-200'}`}
              >
                <Bell className="w-4 h-4" />
                <span>Alerts</span>
              </button>
              <button 
                onClick={() => { playRelayClick(); setActiveTab('health'); }} 
                className={`flex flex-col items-center gap-0.5 ${activeTab === 'health' ? 'text-aegis-cyan font-bold' : 'hover:text-slate-200'}`}
              >
                <Cpu className="w-4 h-4" />
                <span>Diag</span>
              </button>
              <button 
                onClick={() => { playRelayClick(); setActiveTab('settings'); }} 
                className={`flex flex-col items-center gap-0.5 ${activeTab === 'settings' ? 'text-aegis-cyan font-bold' : 'hover:text-slate-200'}`}
              >
                <Sliders className="w-4 h-4" />
                <span>Setup</span>
              </button>
              <button 
                onClick={() => { playRelayClick(); setActiveTab('history'); }} 
                className={`flex flex-col items-center gap-0.5 ${activeTab === 'history' ? 'text-aegis-cyan font-bold' : 'hover:text-slate-200'}`}
              >
                <History className="w-4 h-4" />
                <span>Logs</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Screen bottom virtual home bar indicator */}
      <div className="pb-2.5 bg-white/5 border-t border-white/5 flex justify-center backdrop-blur-md">
        <div className="w-24 h-1 bg-white/20 rounded-full mt-1.5" />
      </div>
    </div>
  );
}
