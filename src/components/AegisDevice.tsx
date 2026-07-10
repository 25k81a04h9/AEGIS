import React, { useState, useRef, useEffect } from 'react';
import { Shield, Settings, Zap, RotateCcw, HelpCircle, Activity } from 'lucide-react';
import { AegisStatus, SimulationType } from '../types';
import { playRelayClick, playAlarmBeep, playSystemReadyChord } from '../utils/audio';

interface AegisDeviceProps {
  status: AegisStatus;
  riskLevel: number;
  metrics: {
    gas: number;
    temp: number;
    voltage: number;
    current: number;
    battery: number;
  };
  activeSimulation: SimulationType | null;
  onTest?: () => void;
  onReset?: () => void;
  className?: string;
  transparentMode?: boolean; // For Engineering Explorer exploded view
}

export default function AegisDevice({
  status,
  riskLevel,
  metrics,
  activeSimulation,
  onTest,
  onReset,
  className = '',
  transparentMode = false,
}: AegisDeviceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const [valveAngle, setValveAngle] = useState(0);

  // Advanced 3D Orbit, Zoom, Pan states
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [manualRotation, setManualRotation] = useState({ x: 10, y: 15 }); // beautiful default perspective tilt
  const [zoom, setZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  // Manage physical motorized valve angle based on safety state
  useEffect(() => {
    if (status === 'CRITICAL' || status === 'WARNING') {
      // Simulate slow closure of motorized valve (rotate to 90 degrees)
      const interval = setInterval(() => {
        setValveAngle((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 15;
        });
      }, 100);
      return () => clearInterval(interval);
    } else {
      // Return to open state
      const interval = setInterval(() => {
        setValveAngle((prev) => {
          if (prev <= 0) {
            clearInterval(interval);
            return 0;
          }
          return prev - 15;
        });
      }, 80);
      return () => clearInterval(interval);
    }
  }, [status]);

  // Slow continuous auto-rotation around Y-axis when idle (not hovered/dragged)
  useEffect(() => {
    if (isDragging || isHovered) return;

    let frameId: number;
    const animate = () => {
      setManualRotation((prev) => ({
        ...prev,
        y: (prev.y + 0.15) % 360,
      }));
      frameId = requestAnimationFrame(animate);
    };
    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [isDragging, isHovered]);

  // Set up passive:false wheel listener directly on element to support smooth local zooming
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleWheelEvent = (e: WheelEvent) => {
      e.preventDefault();
      const zoomDelta = e.deltaY * -0.0015;
      setZoom((prev) => Math.min(Math.max(prev + zoomDelta, 0.6), 1.6));
    };

    el.addEventListener('wheel', handleWheelEvent, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheelEvent);
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('input')) {
      return; // let UI interactions pass through
    }
    e.preventDefault();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;

      if (e.shiftKey) {
        // Shift + Drag = Pan spatial displacement
        setPan((prev) => ({
          x: prev.x + deltaX,
          y: prev.y + deltaY,
        }));
      } else {
        // Drag = Orbit 3D Rotation
        setManualRotation((prev) => ({
          x: Math.min(Math.max(prev.x - deltaY * 0.5, -60), 60), // clamp vertical tilt
          y: prev.y + deltaX * 0.5,
        }));
      }
      setDragStart({ x: e.clientX, y: e.clientY });
    } else {
      // Hover perspective physics using stable, cached client rect (prevents 3D feedback loop jitter!)
      if (!rectRef.current && containerRef.current) {
        rectRef.current = containerRef.current.getBoundingClientRect();
      }
      if (rectRef.current) {
        const rect = rectRef.current;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        const x = (mouseX / rect.width - 0.5) * 8; // subtle tilt X
        const y = (mouseY / rect.height - 0.5) * -8; // subtle tilt Y
        setTilt({ x, y });
      }
    }
  };

  const handleMouseEnter = () => {
    if (containerRef.current) {
      rectRef.current = containerRef.current.getBoundingClientRect();
    }
    setIsHovered(true);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    rectRef.current = null;
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const handleResetCamera = () => {
    setManualRotation({ x: 10, y: 15 });
    setZoom(1.0);
    setPan({ x: 0, y: 0 });
    playRelayClick();
  };

  // Define status styling
  const getStatusColor = () => {
    switch (status) {
      case 'SAFE':
        return {
          main: '#22C55E', // Green
          glow: 'rgba(34, 197, 94, 0.4)',
          text: 'text-emerald-400',
          bg: 'bg-emerald-950/40',
          border: 'border-emerald-800/50'
        };
      case 'ANALYZING':
        return {
          main: '#F59E0B', // Amber
          glow: 'rgba(245, 158, 11, 0.4)',
          text: 'text-amber-400',
          bg: 'bg-amber-950/40',
          border: 'border-amber-800/50'
        };
      case 'WARNING':
      case 'CRITICAL':
        return {
          main: '#EF4444', // Red
          glow: 'rgba(239, 68, 68, 0.4)',
          text: 'text-red-400',
          bg: 'bg-red-950/40',
          border: 'border-red-800/50'
        };
      default:
        return {
          main: '#FF9D00', // Tactical Amber
          glow: 'rgba(255, 157, 0, 0.4)',
          text: 'text-aegis-cyan',
          bg: 'bg-slate-900/40',
          border: 'border-slate-800/50'
        };
    }
  };

  const statusColor = getStatusColor();

  return (
    <div
      id="aegis-device-root"
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseEnter={handleMouseEnter}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      className={`relative cursor-grab active:cursor-grabbing select-none ${className}`}
      style={{
        perspective: 1200,
        transformStyle: 'preserve-3d',
      }}
    >
      {/* 3D Orbit Controls HUD Overlay */}
      <div className="absolute -top-10 left-0 right-0 flex justify-between items-center px-3 py-1 rounded-xl bg-slate-950/80 border border-white/10 text-[8px] font-mono text-slate-400 z-30 backdrop-blur-md pointer-events-auto">
        <div className="flex gap-2">
          <span>DRAG: SPIN</span>
          <span className="text-white/25">|</span>
          <span>SHIFT+DRAG: PAN</span>
          <span className="text-white/25">|</span>
          <span>SCROLL: ZOOM</span>
        </div>
        {(manualRotation.x !== 10 || manualRotation.y !== 15 || zoom !== 1.0 || pan.x !== 0 || pan.y !== 0) && (
          <button 
            onClick={handleResetCamera}
            className="text-aegis-cyan hover:text-white font-bold transition-all underline decoration-dotted underline-offset-2"
          >
            RESET VIEW
          </button>
        )}
      </div>

      {/* 3D Wrapper */}
      <div
        className="w-full h-full transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom}) rotateX(${manualRotation.x + tilt.y}deg) rotateY(${manualRotation.y + tilt.x}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* 3D Volumetric Enclosure Box Container */}
        <div 
          id="hardware-enclosure-box"
          className="relative w-full h-[520px] overflow-visible"
          style={{
            transformStyle: 'preserve-3d',
          }}
        >
          {/* 1. LEFT WALL - RIBBED HEAT SINK (OFFSET BY 32px FROM CORNERS TO PREVENT JAGGED OVERLAPS) */}
          <div 
            className="absolute left-[-20px] top-[32px] bottom-[32px] w-[40px] bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 border-y border-white/10 flex flex-col justify-around py-6 px-1 shadow-inner"
            style={{
              transform: 'rotateY(-90deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {[...Array(15)].map((_, i) => (
              <div key={i} className="h-[2px] bg-black/80 rounded-full border-t border-white/[0.02]" />
            ))}
          </div>

          {/* 2. RIGHT WALL - RIBBED HEAT SINK */}
          <div 
            className="absolute right-[-20px] top-[32px] bottom-[32px] w-[40px] bg-gradient-to-l from-slate-950 via-slate-900 to-slate-800 border-y border-white/10 flex flex-col justify-around py-6 px-1 shadow-inner"
            style={{
              transform: 'rotateY(90deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {[...Array(15)].map((_, i) => (
              <div key={i} className="h-[2px] bg-black/80 rounded-full border-t border-white/[0.02]" />
            ))}
          </div>

          {/* 3. TOP WALL - AIR FLOW GRILLS */}
          <div 
            className="absolute top-[-20px] left-[32px] right-[32px] h-[40px] bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800 border-x border-white/10 flex justify-around px-6 py-1.5 shadow-inner"
            style={{
              transform: 'rotateX(90deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            {[...Array(12)].map((_, i) => (
              <div key={i} className="w-[2px] h-full bg-black/80 rounded-full border-l border-white/[0.02]" />
            ))}
          </div>

          {/* 4. BOTTOM WALL - POWER INPUTS AND SENSOR PORTS */}
          <div 
            className="absolute bottom-[-20px] left-[32px] right-[32px] h-[40px] bg-gradient-to-t from-slate-950 via-slate-900 to-slate-800 border-x border-white/10 flex justify-around items-center px-4 shadow-inner"
            style={{
              transform: 'rotateX(-90deg)',
              transformStyle: 'preserve-3d',
            }}
          >
            <div className="flex gap-4">
              <div className="w-3.5 h-3.5 rounded-full bg-black border border-slate-700 shadow-inner flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500/40" />
              </div>
              <div className="w-3.5 h-3.5 rounded-full bg-black border border-slate-700 shadow-inner flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500/40" />
              </div>
              <div className="w-3.5 h-3.5 rounded-full bg-black border border-slate-700 shadow-inner flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500/40" />
              </div>
            </div>
          </div>

          {/* 5. BACK COVER PLATE - INDUSTRIAL SPECIFICATIONS AND CERTIFICATIONS */}
          <div 
            className="absolute inset-0 rounded-[32px] border bg-gradient-to-br from-slate-950 via-[#0a0f1d] to-[#040811] border-white/10 flex flex-col justify-between p-6 shadow-2xl overflow-hidden"
            style={{
              transform: 'translateZ(-20px) rotateY(180deg)',
              backfaceVisibility: 'hidden',
            }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.04),transparent_75%)] pointer-events-none" />
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_24px]" />
            
            <div className="flex justify-between items-start border-b border-white/10 pb-4 z-10">
              <div className="text-left">
                <div className="text-[10px] font-display font-black text-indigo-400 tracking-wider uppercase">Aegis Security Core</div>
                <div className="text-[7px] font-mono text-slate-500 uppercase tracking-widest">OFFLINE SURVEILLANCE & TRIP UNIT</div>
              </div>
              <div className="px-1.5 py-0.5 rounded border border-indigo-500/30 bg-indigo-950/20 text-[6px] font-mono text-indigo-300 font-bold">
                REV S3_PRO
              </div>
            </div>

            {/* Tech Decals Specs Block */}
            <div className="my-auto space-y-4 py-4 text-left z-10">
              <div className="grid grid-cols-2 gap-x-4 gap-y-3 font-mono text-[7px] text-slate-400">
                <div>
                  <span className="text-slate-600 block text-[6.5px]">MODEL ID:</span>
                  <span className="text-slate-300 font-bold">AG-108S-ESP32-S3</span>
                </div>
                <div>
                  <span className="text-slate-600 block text-[6.5px]">SERIAL NO:</span>
                  <span className="text-indigo-400 font-bold">0x7E3A9F24_REV3</span>
                </div>
                <div>
                  <span className="text-slate-600 block text-[6.5px]">AUX TRIP LINE:</span>
                  <span className="text-slate-300 font-bold">30A Max @ 250V AC</span>
                </div>
                <div>
                  <span className="text-slate-600 block text-[6.5px]">ACTUATOR DRIVE:</span>
                  <span className="text-slate-300 font-bold">12V Pulse, 1.2A Coaxial</span>
                </div>
                <div>
                  <span className="text-slate-600 block text-[6.5px]">OPERATING VOLTS:</span>
                  <span className="text-slate-300 font-bold">100V-500V AC ~ 50/60Hz</span>
                </div>
                <div>
                  <span className="text-slate-600 block text-[6.5px]">HARDWARE CORRELATION:</span>
                  <span className="text-emerald-400 font-bold">SIL-3 Deterministic Loop</span>
                </div>
              </div>

              <div className="p-2.5 rounded bg-black/50 border border-white/5 space-y-1.5 text-center">
                <div className="text-[6px] font-mono text-slate-500 uppercase tracking-wider font-bold">COMPLIANCE & SYSTEM ATTESTATION</div>
                <div className="flex justify-center gap-3 text-[7.5px] font-mono font-bold text-slate-400">
                  <span>SIL-3 RATED</span>
                  <span className="text-slate-600">•</span>
                  <span>FCC ID: 2A8XF-AEGIS53</span>
                  <span className="text-slate-600">•</span>
                  <span>IP54 COMPLIANT</span>
                </div>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 flex justify-between items-center text-[7px] font-mono text-slate-500 z-10">
              <span>MADE IN THE USA BY AEGIS LABS INC.</span>
              <span className="text-red-500/70 font-bold tracking-tighter animate-pulse">⚠️ CAUTION: SHOCK HAZARD</span>
            </div>
          </div>

          {/* 6. FRONT COVER PLATE - THE RICH GLASS INTERACTIVE INTERFACE */}
          <div 
            className={`absolute inset-0 rounded-[32px] border transition-all duration-500 flex flex-col justify-between p-6 shadow-2xl overflow-visible ${
              transparentMode 
                ? 'bg-slate-950/75 border-white/20 backdrop-blur-xl shadow-lg' 
                : 'bg-[#0b0f19]/95 border-white/15 backdrop-blur-2xl shadow-xl shadow-black/40'
            }`}
            style={{
              transform: 'translateZ(20px)',
              transformStyle: 'preserve-3d',
              backfaceVisibility: 'hidden',
            }}
          >
            {/* Subtle reflection overlay */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-transparent via-white/[0.01] to-white/[0.03] pointer-events-none" />

            {/* Premium Industrial Corner Screws */}
            <div className="absolute top-3 left-3 w-3 h-3 rounded-full bg-slate-800 border border-slate-700 shadow-inner flex items-center justify-center">
              <div className="w-1.5 h-0.5 bg-slate-600 rotate-45" />
            </div>
            <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-slate-800 border border-slate-700 shadow-inner flex items-center justify-center">
              <div className="w-1.5 h-0.5 bg-slate-600 -rotate-12" />
            </div>
            <div className="absolute bottom-3 left-3 w-3 h-3 rounded-full bg-slate-800 border border-slate-700 shadow-inner flex items-center justify-center">
              <div className="w-1.5 h-0.5 bg-slate-600 12" />
            </div>
            <div className="absolute bottom-3 right-3 w-3 h-3 rounded-full bg-slate-800 border border-slate-700 shadow-inner flex items-center justify-center">
              <div className="w-1.5 h-0.5 bg-slate-600 -rotate-45" />
            </div>

            {/* UPPER SECTION: Logo & Power Lights */}
            <div className="flex items-center justify-between z-10" style={{ transform: 'translateZ(10px)' }}>
              {/* Logo */}
              <div className="flex items-center gap-1.5 text-left">
                <div className="relative p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                  <Shield className="w-4 h-4 text-aegis-cyan" />
                  <div className="absolute inset-0 rounded-lg bg-aegis-cyan/10 blur-sm" />
                </div>
                <div>
                  <div className="text-xs font-display font-bold tracking-wider text-white">AEGIS</div>
                  <div className="text-[7px] font-mono tracking-widest text-slate-500 uppercase">Offline Guard</div>
                </div>
              </div>

              {/* Ventilation slots on upper face */}
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="w-1.5 h-6 rounded-sm bg-black/80 shadow-inner border-t border-white/[0.03]" />
                ))}
              </div>

              {/* LED cluster: Power and Battery */}
              <div className="flex items-center gap-3">
                {/* Battery Indicator Lights */}
                <div className="flex flex-col items-end gap-0.5">
                  <span className="text-[7px] font-mono text-slate-500">BATT BACKUP</span>
                  <div className="flex gap-0.5 items-center">
                    {[1, 2, 3, 4].map((step, idx) => {
                      const battPct = metrics.battery;
                      const isActive = battPct >= (idx + 1) * 25;
                      return (
                        <div
                          key={step}
                          className={`w-2 h-1 rounded-[1px] transition-colors duration-300 ${
                            isActive 
                              ? 'bg-emerald-500 shadow-[0_0_4px_rgba(16,185,129,0.6)]' 
                              : 'bg-slate-800'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Power LED Indicator */}
                <div className="flex flex-col items-center">
                  <span className="text-[7px] font-mono text-slate-500">SYS POWER</span>
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_6px_rgba(59,130,246,0.8)] animate-pulse" />
                </div>
              </div>
            </div>

            {/* MIDDLE SECTION: OLED LCD Status Panel (TRANSFORMED IN Z FOR LUXURIOUS PARALLAX DEPTH) */}
            <div className="my-3 z-10" style={{ transform: 'translateZ(18px)', transformStyle: 'preserve-3d' }}>
              <div className="relative rounded-2xl bg-[#030712]/90 border border-white/10 p-4 shadow-inner overflow-hidden backdrop-blur-md">
                {/* Subtle glass scanline scan effect */}
                <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%] pointer-events-none opacity-40" />

                {/* Header metrics */}
                <div className="flex justify-between items-center border-b border-slate-900 pb-2 mb-2 font-mono text-[9px] text-slate-400">
                  <div className="flex items-center gap-1">
                    <Activity className="w-3 h-3 text-aegis-cyan animate-pulse" />
                    <span>CORE ACTIVE</span>
                  </div>
                  <div className="text-slate-500">V: 1.0.8a_OFFLINE</div>
                </div>

                {/* LCD Core Layout */}
                <div className="grid grid-cols-12 gap-3 items-center">
                  {/* Visual Status Indicator & Big Risk Gauge */}
                  <div className="col-span-5 flex flex-col items-center justify-center border-r border-slate-900 pr-1.5">
                    <span className="text-[7px] font-mono text-slate-500 uppercase tracking-widest mb-1">DECISION CORE</span>
                    
                    {/* Glowing core indicator */}
                    <div 
                      className={`w-14 h-14 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-300 ${statusColor.border} ${statusColor.bg}`}
                      style={{
                        boxShadow: `inset 0 0 10px ${statusColor.glow}, 0 0 10px ${statusColor.glow}`
                      }}
                    >
                      <span className={`text-[10px] font-display font-black tracking-tighter ${statusColor.text}`}>
                        {status}
                      </span>
                      <span className="text-[8px] font-mono text-slate-400">
                        {riskLevel}% RISK
                      </span>
                    </div>
                  </div>

                  {/* Right side metrics monitor */}
                  <div className="col-span-7 font-mono text-[9px] text-slate-300 space-y-1 text-left">
                    <div className="flex justify-between">
                      <span className="text-slate-500">LPG GAS:</span>
                      <span className={metrics.gas > 40 ? 'text-red-400 font-bold' : metrics.gas > 15 ? 'text-amber-400' : 'text-emerald-400'}>
                        {metrics.gas.toFixed(1)}% {metrics.gas > 40 ? '⚠️' : 'OK'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">TEMP:</span>
                      <span className={metrics.temp > 45 ? 'text-red-400 font-bold' : metrics.temp > 35 ? 'text-amber-400' : 'text-slate-300'}>
                        {metrics.temp.toFixed(1)}°C
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">MAINS V:</span>
                      <span className={(metrics.voltage > 250 || metrics.voltage < 180) ? 'text-red-400 font-bold' : 'text-slate-300'}>
                        {metrics.voltage.toFixed(0)}V
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">CURRENT:</span>
                      <span className={metrics.current > 15 ? 'text-red-400 font-bold' : 'text-slate-300'}>
                        {metrics.current.toFixed(2)}A
                      </span>
                    </div>

                    {/* Tiny risk meter bar */}
                    <div className="pt-1.5">
                      <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                        <div 
                          className="h-full rounded-full transition-all duration-300 bg-gradient-to-r from-emerald-500 via-amber-500 to-red-500"
                          style={{ width: `${Math.min(riskLevel, 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Animated bottom message scrolling ticker */}
                <div className="mt-2 bg-slate-950/60 p-1 rounded border border-slate-900/50 font-mono text-[8px] flex items-center justify-between text-slate-400 overflow-hidden text-left">
                  <span className="text-aegis-cyan animate-pulse">&gt;</span>
                  <span className="truncate w-full pl-1.5">
                    {status === 'SAFE' && "ONLINE SECURITY PROTOCOLS ENFORCED. ALL IN SYSTEMS NORMAL."}
                    {status === 'ANALYZING' && "DETECTION EVENT RECORDED. EXECUTING INTEGRITY CORRELATIONS."}
                    {status === 'WARNING' && `WARNING: ELEVATED RISK IN ${activeSimulation?.toUpperCase()}. STANDBY.`}
                    {status === 'CRITICAL' && `CRITICAL EMERGENCY IN ${activeSimulation?.toUpperCase()}. ENFORCING AUTONOMOUS ACTION.`}
                  </span>
                </div>
              </div>
            </div>

            {/* LOWER SECTION: Central RGB Status breathing glow (FLOAT MORE PROMINENTLY IN 3D FOR AWESOME POP) */}
            <div className="relative flex flex-col items-center justify-center py-4 z-10" style={{ transform: 'translateZ(26px)', transformStyle: 'preserve-3d' }}>
              {/* RGB Halo Ring */}
              <div 
                className="w-16 h-16 rounded-full border flex items-center justify-center transition-all duration-500 cursor-help"
                style={{
                  backgroundColor: 'rgba(3, 7, 18, 0.95)',
                  borderColor: statusColor.main,
                  boxShadow: `0 0 30px ${statusColor.glow}, inset 0 0 15px ${statusColor.glow}`
                }}
                title="Breathing RGB status beacon. Displays local risk level clearly from a distance."
              >
                <div 
                  className="w-8 h-8 rounded-full transition-all duration-500"
                  style={{
                    backgroundColor: statusColor.main,
                    filter: 'blur(3px)',
                    opacity: status === 'SAFE' ? 0.6 : 0.9,
                    animation: status === 'SAFE' ? 'pulse-cyan 3s infinite' : 'pulse-cyan 0.8s infinite'
                  }}
                />
              </div>
              <span className="text-[8px] font-mono text-slate-500 mt-2 uppercase tracking-widest">BEACON BEAT</span>
            </div>

            {/* TACTILE INTERACTION: Test / Reset Buttons (ELEGANT 3D TACTILITY POP) */}
            <div className="grid grid-cols-2 gap-4 my-2 z-10" style={{ transform: 'translateZ(14px)' }}>
              <button
                onClick={() => {
                  playRelayClick();
                  if (onTest) onTest();
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-b from-slate-900 to-slate-950 hover:from-slate-800 hover:to-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono text-white transition-all active:scale-95 shadow-md active:shadow-sm"
              >
                <Zap className="w-3.5 h-3.5 text-aegis-cyan" />
                <span>TEST</span>
              </button>
              <button
                onClick={() => {
                  playRelayClick();
                  setTimeout(() => playSystemReadyChord(), 200);
                  if (onReset) onReset();
                }}
                className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-b from-slate-900 to-slate-950 hover:from-slate-800 hover:to-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono text-white transition-all active:scale-95 shadow-md active:shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                <span>RESET</span>
              </button>
            </div>

            {/* BOTTOM RAIL: Cables, Connectors & Outputs */}
            <div className="border-t border-slate-900 pt-3 z-10" style={{ transform: 'translateZ(10px)' }}>
              <div className="flex justify-between items-center">
                {/* Connected sensors terminals list */}
                <div className="flex flex-col gap-0.5 text-left">
                  <span className="text-[7px] font-mono text-slate-500">SENSOR CHANNELS (INPUT)</span>
                  <div className="flex gap-1.5">
                    {[
                      { id: 'gas', color: 'bg-emerald-500' },
                      { id: 'smoke', color: 'bg-sky-500' },
                      { id: 'fire', color: 'bg-red-500' },
                      { id: 'electrical', color: 'bg-amber-500' },
                    ].map((chan) => {
                      const isSparking = activeSimulation === chan.id;
                      return (
                        <div
                          key={chan.id}
                          className={`w-3.5 h-3 rounded-md flex items-center justify-center border border-slate-800 bg-slate-950 ${
                            isSparking ? 'border-red-500 animate-bounce' : ''
                          }`}
                          title={`Sensor channel input: ${chan.id}`}
                        >
                          <div className={`w-1.5 h-1.5 rounded-full ${chan.color} ${isSparking ? 'animate-ping' : ''}`} />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Automated physical outputs state */}
                <div className="flex flex-col items-end gap-0.5">
                  <span className="text-[7px] font-mono text-slate-500">RELAY & DRIVER STATE (OUTPUT)</span>
                  <div className="flex gap-2 font-mono text-[8px] text-slate-400">
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                      <span>FAN:</span>
                      <span className={(status === 'CRITICAL' || status === 'WARNING') ? 'text-emerald-400 font-bold animate-pulse' : 'text-slate-600'}>
                        {(status === 'CRITICAL' || status === 'WARNING') ? 'ON' : 'OFF'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                      <span>VALVE:</span>
                      <span className={(status === 'CRITICAL' || status === 'WARNING') ? 'text-red-400 font-bold' : 'text-slate-600'}>
                        {valveAngle === 90 ? 'CLOSED' : `${valveAngle}°`}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 3D CONNECTING PIPE - EXTENDING DOWN FROM CHASSIS CENTER PLANE */}
        <div 
          className="absolute bottom-[-16px] left-1/2 -translate-x-1/2 w-8 border-x border-slate-700 shadow-inner"
          style={{
            height: '16px',
            transform: 'translateZ(0px) translateX(-50%)',
            transformStyle: 'preserve-3d',
            backgroundImage: 'linear-gradient(to right, #334155, #1e293b, #334155)',
          }}
        />

        {/* PHYSICAL VALVE MOTORIZED ATTACHMENT IN 3D PERSPECTIVE (CENTER PLANE AT Z=0) */}
        <div 
          className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 w-48 bg-gradient-to-b from-slate-800 to-slate-950 border border-slate-700 rounded-b-2xl p-3 shadow-xl flex items-center justify-between transition-all duration-500"
          style={{
            transform: 'translateZ(0px) translateX(-50%)',
            boxShadow: '0 15px 25px rgba(0,0,0,0.6)',
            transformStyle: 'preserve-3d'
          }}
        >
          <div className="flex flex-col text-left">
            <span className="text-[7px] font-mono text-slate-500">AEGIS MOTORIZED VALVE</span>
            <span className="text-[9px] font-mono text-slate-300 font-bold">LPG ISOLATOR</span>
          </div>

          {/* Rotating mechanical wheel of the ball valve */}
          <div className="relative w-10 h-10 rounded-full bg-slate-950 border-2 border-slate-800 flex items-center justify-center overflow-hidden shadow-inner">
            <div 
              className="w-1.5 h-8 bg-red-500 rounded-full transition-transform duration-300 ease-out"
              style={{
                transform: `rotate(${valveAngle}deg)`,
                boxShadow: '0 0 5px rgba(239, 68, 68, 0.5)'
              }}
            />
            {/* Center bolt */}
            <div className="absolute w-2.5 h-2.5 rounded-full bg-slate-700 border border-slate-600 shadow-inner" />
          </div>

          <div className="flex flex-col items-end">
            <span className="text-[7px] font-mono text-slate-500">ACTUATOR</span>
            <span className={`text-[8px] font-mono font-bold ${valveAngle === 90 ? 'text-red-400' : 'text-emerald-400'}`}>
              {valveAngle === 90 ? '100% SHUT' : 'OPEN'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
