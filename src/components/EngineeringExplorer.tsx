import React, { useState, useEffect } from 'react';
import { 
  Cpu, Zap, RefreshCw, Layers, ShieldCheck, Activity,
  Info, Eye, EyeOff, Play, Check, ToggleLeft, ToggleRight
} from 'lucide-react';
import { HARDWARE_COMPONENTS } from '../data';
import { HardwareComponent } from '../types';
import { playRelayClick, playAlarmBeep, playSystemReadyChord } from '../utils/audio';

export default function EngineeringExplorer() {
  const [isExploded, setIsExploded] = useState(true);
  const [focusedCompId, setFocusedCompId] = useState<string | null>('esp32_core');
  const [activeFlowMode, setActiveFlowMode] = useState<'normal' | 'signal' | 'power'>('normal');
  const [assemblyStep, setAssemblyStep] = useState<number>(5); // 0 to 5 steps of assembly
  const [isAssembling, setIsAssembling] = useState(false);

  // Holographic 3D mouse tilt states
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const containerRef = React.useRef<HTMLDivElement>(null);
  const rectRef = React.useRef<DOMRect | null>(null);

  const handleMouseEnter = () => {
    if (containerRef.current) {
      rectRef.current = containerRef.current.getBoundingClientRect();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!rectRef.current && containerRef.current) {
      rectRef.current = containerRef.current.getBoundingClientRect();
    }
    if (rectRef.current) {
      const rect = rectRef.current;
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const x = (mouseX / rect.width - 0.5) * 20; // 20 degrees max tilt
      const y = (mouseY / rect.height - 0.5) * -20;
      setTilt({ x, y });
    }
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    setTilt({ x: 0, y: 0 });
  };

  const focusedComponent = HARDWARE_COMPONENTS.find(c => c.id === focusedCompId) || HARDWARE_COMPONENTS[3];

  // Auto-run assembly sequence if trigger click
  const triggerAssemblyAnimation = () => {
    if (isAssembling) return;
    setIsAssembling(true);
    setIsExploded(false);
    setAssemblyStep(0);
    playRelayClick();

    const interval = setInterval(() => {
      setAssemblyStep((prev) => {
        if (prev >= 5) {
          clearInterval(interval);
          setIsAssembling(false);
          playSystemReadyChord();
          return 5;
        }
        playAlarmBeep(1000, 0.05);
        return prev + 1;
      });
    }, 1200);
  };

  return (
    <div id="engineering-explorer-section" className="p-6 rounded-[32px] bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl space-y-6">
      
      {/* Upper Navigation and Details Header */}
      <div className="flex flex-wrap justify-between items-center border-b border-white/10 pb-4 gap-4">
        <div>
          <h3 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-aegis-cyan" />
            <span>Exploded Hardware Engineering Explorer</span>
          </h3>
          <p className="text-xs text-slate-300 mt-0.5">Explore the physical components of the AEGIS hardware system. Inspect layers and offline circuits.</p>
        </div>

        {/* Action controllers */}
        <div className="flex flex-wrap gap-2.5">
          {/* Explode switch button */}
          <button
            onClick={() => { playRelayClick(); setIsExploded(!isExploded); }}
            className={`py-1.5 px-3 rounded-xl text-xs font-mono font-bold flex items-center gap-2 border transition-all active:scale-95 ${
              isExploded 
                ? 'bg-white/20 text-white border-white/35 shadow-md backdrop-blur-md' 
                : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:border-white/25 hover:text-white'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isExploded ? 'rotate-180' : ''} transition-transform duration-500`} />
            <span>{isExploded ? 'EXPLODED EXPANSION' : 'COLLAPSED CASING'}</span>
          </button>

          {/* Toggle Flow Maps */}
          <div className="bg-white/5 p-1 rounded-xl border border-white/10 flex gap-1">
            <button
              onClick={() => { playRelayClick(); setActiveFlowMode('normal'); }}
              className={`py-1 px-2.5 rounded-lg text-[10px] font-mono font-semibold transition-all ${
                activeFlowMode === 'normal' ? 'bg-white/15 text-white border border-white/15 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              PHYSICAL
            </button>
            <button
              onClick={() => { playRelayClick(); setActiveFlowMode('signal'); }}
              className={`py-1 px-2.5 rounded-lg text-[10px] font-mono font-semibold transition-all ${
                activeFlowMode === 'signal' ? 'bg-white/15 text-aegis-cyan border border-white/15 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              SIGNAL FLOW
            </button>
            <button
              onClick={() => { playRelayClick(); setActiveFlowMode('power'); }}
              className={`py-1 px-2.5 rounded-lg text-[10px] font-mono font-semibold transition-all ${
                activeFlowMode === 'power' ? 'bg-white/15 text-amber-300 border border-white/15 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              POWER MESH
            </button>
          </div>

          {/* Build Mode Simulator trigger */}
          <button
            onClick={triggerAssemblyAnimation}
            disabled={isAssembling}
            className={`py-1.5 px-3 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 border transition-all ${
              isAssembling 
                ? 'bg-white/5 border-white/5 text-slate-600 cursor-not-allowed' 
                : 'bg-white/5 text-white border-white/10 hover:bg-white/10 hover:border-white/20 hover:border-white/20 active:scale-95'
            }`}
          >
            <Play className="w-3.5 h-3.5 text-aegis-cyan" />
            <span>{isAssembling ? `BUILDING (${assemblyStep}/5)` : 'RUN BUILD SIMULATION'}</span>
          </button>
        </div>
      </div>

      {/* Main Grid Layout: Interactive Exploded View Left, Component Detailed Analysis Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COMPONENT: 2.5D Layered Exploded Diagram canvas */}
        <div 
          ref={containerRef}
          onMouseEnter={handleMouseEnter}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="lg:col-span-7 relative h-[560px] rounded-[32px] bg-white/5 border border-white/15 overflow-hidden p-6 flex items-center justify-center shadow-lg backdrop-blur-xl pointer-events-auto select-none"
          style={{
            perspective: 1200,
            transformStyle: 'preserve-3d',
          }}
        >
          
          {/* Subtle tech blueprint grid background lines */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,157,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,157,0,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
 
          {/* Glowing flow animation overlays */}
          {activeFlowMode === 'signal' && (
            <div className="absolute inset-x-6 bottom-8 p-3 rounded-xl bg-[#818cf8]/10 border border-[#818cf8]/35 text-center font-mono text-[10px] text-[#a5b4fc] animate-pulse z-30">
              ⚡ SIGNAL SEQUENCE ACTIVE: MQ2 Sensor Terminal → ESP32 Logic Engine → H-Bridge Driver → Motorized Ball Valve SHUT
            </div>
          )}
          {activeFlowMode === 'power' && (
            <div className="absolute inset-x-6 bottom-8 p-3 rounded-xl bg-amber-500/10 border border-amber-500/35 text-center font-mono text-[10px] text-amber-300 animate-pulse z-30">
              ⚡ DC POWER MESH: 230V Mains → 12V Regulated DC → Smart Battery BMS Charger → MP1584 Buck Converter → Microcontrollers
            </div>
          )}
 
          {/* EXPLODED DIAGRAM RENDER LAYER */}
          <div 
            className="relative w-[360px] h-[480px] flex items-center justify-center transition-transform duration-300 ease-out"
            style={{
              transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
              transformStyle: 'preserve-3d',
            }}
          >
            
            {/* Draw layered components using absolute coordinates */}
            {HARDWARE_COMPONENTS.map((comp) => {
              const isFocused = focusedCompId === comp.id;
              
              // Calculate spatial displacement offset based on Explode Mode
              let transY = 0;
              let transX = 0;
              let scale = 1.0;
              let opacity = 1.0;
              let translateZ = 0;
 
              if (isExploded) {
                // Highly exaggerated offsets to make them float apart clearly
                transY = comp.offsetY * 1.5;
                transX = comp.offsetX * 1.3;
                scale = 0.95;
                translateZ = (comp.zOrder - 8) * 14; // floats components in true 3D spatial depths!
                if (focusedCompId && !isFocused) {
                  opacity = 0.42; // Fade other parts if focusing on one
                }
              } else {
                // Collapsed assembly mode
                transY = comp.offsetY * 0.15; // overlap closely
                transX = comp.offsetX * 0.15;
                translateZ = (comp.zOrder - 8) * 2;
                if (isAssembling) {
                  // Hide components depending on assembly phase
                  const index = HARDWARE_COMPONENTS.indexOf(comp);
                  const stepLimit = Math.floor((HARDWARE_COMPONENTS.length / 5) * assemblyStep);
                  if (index > stepLimit) {
                    opacity = 0;
                  }
                }
              }
 
              // Highlight matching flows
              let isFlowActive = false;
              if (activeFlowMode === 'signal') {
                isFlowActive = ['lcd_display', 'esp32_core', 'custom_pcb', 'motor_driver', 'terminal_blocks', 'buzzer_alarm'].includes(comp.id);
              } else if (activeFlowMode === 'power') {
                isFlowActive = ['esp32_core', 'custom_pcb', 'bms_module', 'battery_pack', 'ac_dc_power', 'dc_dc_buck', 'temp_sensor'].includes(comp.id);
              }
 
              return (
                <button
                  key={comp.id}
                  onClick={() => { playRelayClick(); setFocusedCompId(comp.id); }}
                  className={`absolute p-2 px-3 rounded-xl font-mono text-[10px] text-slate-300 border transition-all duration-500 flex items-center justify-between gap-3 shadow-md ${
                    isFocused 
                      ? 'bg-gradient-to-r from-amber-500/20 to-orange-950/40 border-amber-400 text-white scale-105 z-40 shadow-amber-500/15 ring-2 ring-amber-500/20' 
                      : isFlowActive
                        ? activeFlowMode === 'signal'
                          ? 'bg-amber-500/15 border-amber-400/60 text-amber-300 animate-pulse z-30'
                          : 'bg-amber-500/15 border-amber-500/60 text-amber-300 animate-pulse z-30'
                        : 'bg-[#101520]/80 border-slate-800 hover:border-slate-600 hover:bg-slate-900 z-20'
                  }`}
                  style={{
                    transform: `translate3d(${transX}px, ${transY}px, ${translateZ}px) scale(${scale})`,
                    zIndex: isFocused ? 100 : comp.zOrder,
                    opacity: opacity,
                    width: '180px'
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-[8px] font-bold text-slate-500">
                      {HARDWARE_COMPONENTS.indexOf(comp) + 1}
                    </span>
                    <span className="font-sans font-bold text-[9.5px] truncate max-w-[130px]">
                      {comp.name}
                    </span>
                  </div>
                  <div className={`w-2.5 h-2.5 rounded-full ${isFocused ? 'bg-amber-300 animate-ping' : isFlowActive ? (activeFlowMode === 'signal' ? 'bg-amber-300' : 'bg-amber-300') : 'bg-slate-800'}`} />
                </button>
              );
            })}
 
            {/* Glowing vertical alignment spine and live circuit path overlays */}
            {isExploded && (
              <svg className="absolute inset-0 w-full h-full pointer-events-none z-10 overflow-visible" style={{ transformStyle: 'preserve-3d' }}>
                <line 
                  x1="180" 
                  y1="20" 
                  x2="180" 
                  y2="460" 
                  stroke="rgba(129, 140, 248, 0.2)" 
                  strokeWidth="1.5" 
                  strokeDasharray="4,4" 
                  style={{ transform: 'translateZ(-10px)' }}
                />

                {HARDWARE_COMPONENTS.map((comp) => {
                  if (comp.id === 'esp32_core') return null;

                  // Calculate exact relative centers of devices in 3D projection
                  const cx = 180 + comp.offsetX * 1.3;
                  const cy = 240 + comp.offsetY * 1.5;
                  const cz = (comp.zOrder - 8) * 14;

                  const esp = HARDWARE_COMPONENTS.find(c => c.id === 'esp32_core')!;
                  const ex = 180 + esp.offsetX * 1.3;
                  const ey = 240 + esp.offsetY * 1.5;
                  const ez = (esp.zOrder - 8) * 14;

                  let isFlowActive = false;
                  if (activeFlowMode === 'signal') {
                    isFlowActive = ['lcd_display', 'custom_pcb', 'motor_driver', 'terminal_blocks', 'buzzer_alarm', 'relay_module'].includes(comp.id);
                  } else if (activeFlowMode === 'power') {
                    isFlowActive = ['custom_pcb', 'bms_module', 'battery_pack', 'ac_dc_power', 'dc_dc_buck', 'temp_sensor'].includes(comp.id);
                  }

                  const averageZ = (cz + ez) / 2;

                  return (
                    <g key={`wire-${comp.id}`} style={{ transform: `translateZ(${averageZ}px)` }}>
                      <path
                        d={`M ${cx} ${cy} L ${ex} ${ey}`}
                        stroke={isFlowActive ? (activeFlowMode === 'signal' ? '#ff9d00' : '#fbbf24') : 'rgba(255,255,255,0.06)'}
                        strokeWidth={isFlowActive ? "1.5" : "0.5"}
                        fill="none"
                        className="transition-all duration-500"
                      />
                      {isFlowActive && (
                        <circle
                          r="2.5"
                          fill={activeFlowMode === 'signal' ? '#ffedd5' : '#fef08a'}
                        >
                          <animateMotion
                            path={`M ${cx} ${cy} L ${ex} ${ey}`}
                            dur="2.5s"
                            repeatCount="indefinite"
                          />
                        </circle>
                      )}
                    </g>
                  );
                })}
              </svg>
            )}

          </div>

          {/* Indicator overlay of Explode/Collapsed state */}
          <div className="absolute top-4 left-4 p-3 rounded-xl bg-slate-950/80 border border-slate-900 font-mono text-[9px] text-slate-500 flex flex-col gap-1 select-none pointer-events-none">
            <div className="flex justify-between gap-4">
              <span>EXPLODE EXPANSION:</span>
              <span className={isExploded ? 'text-aegis-cyan font-bold' : 'text-slate-600'}>
                {isExploded ? 'ACTIVE' : 'STANDBY'}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span>ASSEMBLY CORES:</span>
              <span>16 / 16 LOADED</span>
            </div>
          </div>
        </div>

        {/* RIGHT COMPONENT: Focused part analysis dossier card */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-[32px] bg-white/5 border border-white/10 relative overflow-hidden space-y-6 shadow-2xl backdrop-blur-2xl">
            {/* Ambient accent background glow */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-aegis-cyan/5 rounded-full blur-3xl pointer-events-none" />

            {/* Title card */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block">
                AEGIS TECHNICAL SPEC DOSSIER
              </span>
              <div className="flex items-center gap-2.5">
                <div className="p-2 h-fit rounded-xl bg-white/5 border border-white/10 text-aegis-cyan">
                  <Cpu className="w-5 h-5 text-aegis-cyan animate-pulse" />
                </div>
                <div>
                  <h4 className="text-lg font-display font-black tracking-wide text-white">
                    {focusedComponent.name}
                  </h4>
                  <p className="text-[10px] font-mono text-slate-400">
                    ID Reference: sys_hw_core_{focusedComponent.id}
                  </p>
                </div>
              </div>
            </div>

            {/* Purpose & Impact */}
            <div className="space-y-1.5 border-t border-white/10 pt-4">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">PRIMARY PURPOSE</span>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                {focusedComponent.purpose}
              </p>
            </div>

            {/* How it operates */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">PHYSICAL METHOD OF ACTION</span>
              <p className="text-xs text-slate-300 font-sans leading-relaxed">
                {focusedComponent.howItWorks}
              </p>
            </div>

            {/* Contribution to entire system */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">SYSTEM COMPLIANCE ROLE</span>
              <p className="text-xs text-emerald-300/90 font-sans leading-relaxed">
                {focusedComponent.contribution}
              </p>
            </div>

            {/* Terminal connections interface */}
            <div className="grid grid-cols-2 gap-4 border-t border-b border-white/10 py-4 font-mono text-[10px]">
              <div className="space-y-1 pr-2 border-r border-white/10">
                <span className="text-[8px] text-slate-400 uppercase">Input Lines</span>
                <span className="text-slate-300 block leading-normal">{focusedComponent.input}</span>
              </div>
              <div className="space-y-1 pl-2">
                <span className="text-[8px] text-slate-400 uppercase">Output Channels</span>
                <span className="text-aegis-cyan block leading-normal">{focusedComponent.output}</span>
              </div>
            </div>

            {/* Specifications list */}
            <div className="space-y-2">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">HARDWARE PARAMETERS</span>
              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-slate-300">
                {focusedComponent.specs.map((spec, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 p-1.5 bg-white/5 border border-white/10 rounded-lg">
                    <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                    <span className="truncate">{spec}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
