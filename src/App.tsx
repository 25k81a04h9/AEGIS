import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, Volume2, VolumeX, Menu, X, ArrowRight, 
  WifiOff, Cpu, Battery, Layers, Smartphone, Sparkles, 
  ChevronDown, Send, MessageSquare, Phone, Mail, 
  Activity, Star, CheckCircle, Flame, Wind, Droplet, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { AegisStatus, SimulationType, EnvironmentId, NotificationItem, MetricLog } from './types';
import { ENVIRONMENTS, APPLICATIONS_DATA, FAQ_DATA } from './data';
import { setMuted, getMuted, playHeartbeat, playSystemReadyChord, playRelayClick, playSuccessChime, playAlarmBeep } from './utils/audio';

import AegisDevice from './components/AegisDevice';
import AegisConnectApp from './components/AegisConnectApp';
import EmergencySimulation from './components/EmergencySimulation';
import EngineeringExplorer from './components/EngineeringExplorer';
import AegisChatbot from './components/AegisChatbot';

export default function App() {
  // Global View States
  const [showIntro, setShowIntro] = useState(true);
  const [introProgress, setIntroProgress] = useState(0);
  const [introText, setIntroText] = useState('Initializing Sensor Array Matrix...');
  const [activeTab, setActiveTab] = useState<'home' | 'experience' | 'engineering' | 'connect' | 'applications' | 'roadmap' | 'contact'>('home');
  const [soundMuted, setSoundMuted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Shared hardware telemetry states (synchronized across pages!)
  const [deviceStatus, setDeviceStatus] = useState<AegisStatus>('SYSTEM READY');
  const [riskLevel, setRiskLevel] = useState(0);
  const [activeSimulation, setActiveSimulation] = useState<SimulationType | null>(null);
  const [metrics, setMetrics] = useState({
    gas: 0,
    temp: 24,
    voltage: 230,
    current: 2.1,
    battery: 100,
  });

  // Notifications buffer for smartphone applet simulator
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  
  // Historical stream metric graph data
  const [metricHistory, setMetricHistory] = useState<MetricLog[]>(
    Array.from({ length: 24 }, (_, i) => ({
      timestamp: `${i}:00`,
      gas: 2.5 + Math.random() * 2,
      temp: 23.5 + Math.random() * 1.5,
      voltage: 228 + Math.random() * 4,
      current: 1.8 + Math.random() * 0.6,
      battery: 100,
      risk: 0
    }))
  );

  // Contact Form States
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSub, setContactSub] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);

  // FAQ Accordion Active Index
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  // Synced telemetry helper called by simulations laboratory
  const handleStateChange = (status: AegisStatus, risk: number, updatedMetrics: any, activeSim: SimulationType | null) => {
    setDeviceStatus(status);
    setRiskLevel(risk);
    setMetrics(prev => ({ ...prev, ...updatedMetrics }));
    setActiveSimulation(activeSim);

    // Update real-time rolling graph logs
    setMetricHistory(prev => {
      const next = [...prev.slice(1), {
        timestamp: new Date().toLocaleTimeString().slice(0, 5),
        gas: updatedMetrics.gas ?? prev[prev.length - 1].gas,
        temp: updatedMetrics.temp ?? prev[prev.length - 1].temp,
        voltage: updatedMetrics.voltage ?? prev[prev.length - 1].voltage,
        current: updatedMetrics.current ?? prev[prev.length - 1].current,
        battery: updatedMetrics.battery ?? prev[prev.length - 1].battery,
        risk: risk
      }];
      return next;
    });
  };

  const handleNotificationAdd = (noti: NotificationItem) => {
    setNotifications(prev => [noti, ...prev]);
  };

  // Toggle Mute Audio
  const handleMuteToggle = () => {
    const isNextMuted = !soundMuted;
    setSoundMuted(isNextMuted);
    setMuted(isNextMuted);
    playRelayClick();
  };

  // Intro Experience Heartbeat Tick Timer Loop
  useEffect(() => {
    if (!showIntro) return;

    // Pulse heartbeat at staggered times
    const beatInterval = setInterval(() => {
      playHeartbeat();
    }, 1400);

    // Progressive step loading messages
    const step1 = setTimeout(() => {
      setIntroProgress(20);
      setIntroText('Initializing ESP32-S3 Offline Edge Brain...');
    }, 800);

    const step2 = setTimeout(() => {
      setIntroProgress(45);
      setIntroText('Balancing Analog Sensor Bridges (MQ2/IR/ACS712)...');
    }, 1800);

    const step3 = setTimeout(() => {
      setIntroProgress(75);
      setIntroText('Loading Core Autonomous Protection Decision Nodes...');
    }, 3200);

    const step4 = setTimeout(() => {
      setIntroProgress(100);
      setIntroText('System Secure. Local Safety Shield Initialized.');
    }, 4500);

    const finishIntro = setTimeout(() => {
      clearInterval(beatInterval);
      setShowIntro(false);
      playSystemReadyChord();
      setDeviceStatus('SAFE');
    }, 5600);

    return () => {
      clearInterval(beatInterval);
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(step3);
      clearTimeout(step4);
      clearTimeout(finishIntro);
    };
  }, [showIntro]);

  // Contact Form Submission Mock
  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName || !contactEmail || !contactMsg) return;
    setIsSubmittingContact(true);
    playRelayClick();

    setTimeout(() => {
      setIsSubmittingContact(false);
      setContactSuccess(true);
      playSuccessChime();
      // Reset
      setContactName('');
      setContactEmail('');
      setContactSub('');
      setContactMsg('');
    }, 1800);
  };

  // Self Test Triggered via Smartphone Applet
  const triggerSelfTestFromApp = () => {
    playRelayClick();
    setDeviceStatus('ANALYZING');
    setRiskLevel(15);
    speakSystemVoice("Self test initiated. Actuating valve relays.");
    playAlarmBeep(1200, 0.08);

    setTimeout(() => {
      setDeviceStatus('SAFE');
      setRiskLevel(0);
      playSuccessChime();
      speakSystemVoice("Self diagnostic completed successfully. Hardware uncompromised.");
    }, 2500);
  };

  const speakSystemVoice = (text: string) => {
    if (soundMuted) return;
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.05;
      u.pitch = 0.95;
      window.speechSynthesis.speak(u);
    }
  };

  // Intro Screen component rendering
  if (showIntro) {
    return (
      <div className="fixed inset-0 z-50 bg-[#07090e] flex flex-col items-center justify-center p-6 text-white overflow-hidden select-none">
        {/* Animated glowing nodes constellation layout */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Dynamic glowing points representing sensors */}
          {[
            { name: 'Gas Node', x: '15%', y: '25%', delay: 0.1, color: '#10b981' },
            { name: 'Smoke Node', x: '80%', y: '20%', delay: 0.5, color: '#3b82f6' },
            { name: 'Flame Node', x: '25%', y: '75%', delay: 0.9, color: '#ef4444' },
            { name: 'Temp Node', x: '75%', y: '70%', delay: 1.3, color: '#f59e0b' },
            { name: 'Voltage Node', x: '50%', y: '15%', delay: 1.7, color: '#ff7300' },
            { name: 'Current Node', x: '45%', y: '85%', delay: 2.1, color: '#ffcc00' },
          ].map((node, idx) => (
            <div
              key={idx}
              className="absolute flex flex-col items-center transition-opacity duration-1000"
              style={{
                left: node.x,
                top: node.y,
                animationDelay: `${node.delay}s`,
                animation: 'pulse-cyan 3s infinite',
              }}
            >
              <div 
                className="w-3 h-3 rounded-full shadow-lg"
                style={{
                  backgroundColor: node.color,
                  boxShadow: `0 0 15px ${node.color}`
                }}
              />
              <span className="text-[8px] font-mono mt-1 text-slate-500 uppercase tracking-widest">{node.name}</span>
            </div>
          ))}

          {/* Animated central Core Shield drawing wireframes */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-dashed border-aegis-cyan/10 rounded-full animate-spin [animation-duration:35s]" />
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-36 h-36 border border-slate-800 rounded-full animate-reverse-spin [animation-duration:15s]" />
        </div>

        {/* Core Assembling Text Container */}
        <div className="z-10 text-center space-y-6 max-w-md">
          {/* Rotating assembling lock shield */}
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center bg-slate-950 rounded-2xl border border-slate-800 shadow-xl">
            <Shield className="w-10 h-10 text-aegis-cyan animate-pulse" />
            <div className="absolute inset-0 rounded-2xl bg-aegis-cyan/10 blur-md" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-display font-black tracking-widest text-white">AEGIS</h1>
            <p className="text-[10px] font-mono text-slate-400 tracking-[0.25em] uppercase">
              Autonomous Emergency Guardian Intelligence System
            </p>
          </div>

          {/* Visual Loader Bar */}
          <div className="space-y-2.5">
            <div className="w-64 h-1 bg-slate-900 rounded-full mx-auto overflow-hidden border border-slate-800/50">
              <div 
                className="h-full bg-gradient-to-r from-aegis-cyan via-amber-500 to-orange-600 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${introProgress}%` }}
              />
            </div>
            <div className="font-mono text-[9px] text-aegis-cyan animate-pulse tracking-wide">
              &gt;&gt; {introText}
            </div>
          </div>

          {/* Tagline showing up at end */}
          <div className="pt-4 border-t border-slate-900/50">
            <p className="text-[10px] font-display font-bold text-slate-500 uppercase tracking-wider space-x-1">
              <span>Protecting Lives.</span>
              <span className="text-slate-600">•</span>
              <span>Preventing Hazards.</span>
              <span className="text-slate-600">•</span>
              <span className="text-aegis-cyan">Automatically.</span>
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07090e] text-white flex flex-col font-sans relative overflow-x-hidden">
      
      {/* GLOWING AMBIENT BACKGROUNDS (Mesh Gradients) */}
      <div className="absolute top-[-100px] left-[-100px] w-[500px] h-[500px] bg-amber-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-100px] right-[-100px] w-[600px] h-[600px] bg-orange-500/5 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-[20%] right-[10%] w-[300px] h-[300px] bg-yellow-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* HEADER NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white/5 backdrop-blur-md border-b border-white/10 select-none">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div 
            onClick={() => { playRelayClick(); setActiveTab('home'); }}
            className="flex items-center gap-2 cursor-pointer group"
          >
            <div className="relative p-2 rounded-xl bg-white/5 backdrop-blur-lg border border-white/10 group-hover:border-white/20 transition-colors">
              <Shield className="w-5 h-5 text-aegis-cyan" />
              <div className="absolute inset-0 rounded-xl bg-white/5 blur-sm opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div>
              <span className="text-lg font-display font-black tracking-wider text-white">AEGIS</span>
              <span className="text-[7px] font-mono tracking-widest text-white/50 uppercase block">AUTONOMOUS EMERGENCY GUARDIAN</span>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 font-sans text-xs">
            {[
              { id: 'home', label: 'Home' },
              { id: 'experience', label: 'Experience AEGIS' },
              { id: 'engineering', label: 'Engineering Explorer' },
              { id: 'connect', label: 'AEGIS Connect' },
              { id: 'applications', label: 'Applications' },
              { id: 'roadmap', label: 'Roadmap' },
              { id: 'contact', label: 'Contact' }
            ].map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => { playRelayClick(); setActiveTab(link.id as any); }}
                  className={`px-3.5 py-1.5 rounded-xl font-semibold tracking-wide transition-all border ${
                    isActive 
                      ? 'bg-white/20 backdrop-blur-lg border-white/30 text-white shadow-lg' 
                      : 'text-white/70 border-transparent hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Sound Mute & Sidebar CTA Actions */}
          <div className="flex items-center gap-3">
            {/* Audio Muter Button */}
            <button
              onClick={handleMuteToggle}
              className="p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md text-white/70 hover:text-white hover:bg-white/10 hover:border-white/20 transition-all"
              title={soundMuted ? 'Unmute system audio effects' : 'Mute system audio effects'}
            >
              {soundMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-aegis-cyan" />}
            </button>

            {/* Main CTA */}
            <button
              onClick={() => { playRelayClick(); setActiveTab('experience'); }}
              className="hidden sm:flex items-center gap-1.5 py-1.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-bold font-mono transition-all active:scale-95 shadow-lg shadow-amber-500/10 border border-white/10"
            >
              <span>EXPERIENCE ONLINE</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            {/* Mobile menu trigger */}
            <button
              onClick={() => { playRelayClick(); setMobileMenuOpen(!mobileMenuOpen); }}
              className="md:hidden p-2 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md text-white/70 hover:text-white"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

        </div>
      </header>

      {/* MOBILE DROP-DOWN MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden fixed top-16 left-0 right-0 bg-slate-950/90 border-b border-white/15 backdrop-blur-xl z-30 p-6 flex flex-col gap-3 font-sans"
          >
            {[
              { id: 'home', label: 'Home' },
              { id: 'experience', label: 'Experience AEGIS' },
              { id: 'engineering', label: 'Engineering Explorer' },
              { id: 'connect', label: 'AEGIS Connect' },
              { id: 'applications', label: 'Applications' },
              { id: 'roadmap', label: 'Roadmap' },
              { id: 'contact', label: 'Contact' }
            ].map((link) => (
              <button
                key={link.id}
                onClick={() => {
                  playRelayClick();
                  setActiveTab(link.id as any);
                  setMobileMenuOpen(false);
                }}
                className={`py-2 px-3 text-left text-sm rounded-lg transition-all ${
                  activeTab === link.id ? 'bg-white/15 text-indigo-300 border border-white/10' : 'text-white/60 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* CORE VIEWPORT CONTENT */}
      <main className="flex-1 max-w-7xl mx-auto px-6 py-8 w-full">

        {/* 1. HOME CINEMATIC LANDING VIEW */}
        {activeTab === 'home' && (
          <div className="space-y-16 py-4">
            
            {/* HERO HERO SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center min-h-[500px]">
              
              {/* Left text panel */}
              <div className="lg:col-span-6 space-y-6 text-left">
                {/* Brand badge */}
                <div className="inline-flex items-center gap-1.5 py-1 px-3.5 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono text-amber-200 tracking-wider backdrop-blur-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  <span>AUTONOMOUS HAZARD PREVENTION PROTOCOLS</span>
                </div>

                {/* Main Heading */}
                <h2 className="text-4xl md:text-5xl font-display font-black leading-none text-white tracking-tight">
                  AEGIS <br />
                  <span className="bg-gradient-to-r from-amber-200 via-orange-400 to-yellow-400 bg-clip-text text-transparent">
                    Smart Multi-Hazard Detection & Protection
                  </span>
                </h2>

                {/* Subtitle description */}
                <p className="text-sm md:text-base text-slate-300 font-sans leading-relaxed max-w-lg">
                  AEGIS is an intelligent offline safety platform that continuously monitors hazardous conditions, analyzes multiple sensor inputs, and automatically performs physical protective actions before minor faults become catastrophic disasters.
                </p>

                {/* Call to Actions buttons */}
                <div className="flex flex-wrap gap-4 pt-2">
                  <button
                    onClick={() => { playRelayClick(); setActiveTab('experience'); }}
                    className="py-3 px-6 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold font-mono text-xs tracking-wider transition-all active:scale-95 shadow-lg shadow-amber-500/10 flex items-center gap-2 border border-white/10"
                  >
                    <span>EXPERIENCE AEGIS</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { playRelayClick(); setActiveTab('engineering'); }}
                    className="py-3 px-6 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold font-mono text-xs tracking-wider transition-all active:scale-95 backdrop-blur-md"
                  >
                    EXPLORE INTERNAL HARDWARE
                  </button>
                </div>

                {/* Status telemetry ticker */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md grid grid-cols-3 gap-4 font-mono text-center shadow-lg">
                  <div>
                    <span className="text-[8px] text-slate-400 uppercase block">DECISION ENGINE</span>
                    <span className="text-xs text-emerald-400 font-bold">100% OFFLINE</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-400 uppercase block">RESPONSE SPEED</span>
                    <span className="text-xs text-amber-300 font-bold">&lt;0.42 Seconds</span>
                  </div>
                  <div>
                    <span className="text-[8px] text-slate-400 uppercase block">SAFETY COMPLIANCE</span>
                    <span className="text-xs text-white font-bold">SIL-3 Grade</span>
                  </div>
                </div>
              </div>

              {/* Right rotating hardware showcase component */}
              <div className="lg:col-span-6 flex items-center justify-center relative p-4">
                <div className="absolute inset-0 bg-radial-gradient from-aegis-cyan/5 via-transparent to-transparent blur-3xl pointer-events-none" />
                
                {/* Visual hardware widget */}
                <AegisDevice 
                  status={deviceStatus} 
                  riskLevel={riskLevel} 
                  metrics={metrics} 
                  activeSimulation={activeSimulation}
                  onTest={triggerSelfTestFromApp}
                  onReset={() => {
                    setDeviceStatus('SAFE');
                    setRiskLevel(0);
                    setActiveSimulation(null);
                    setMetrics({ gas: 0, temp: 24, voltage: 230, current: 2.1, battery: 96 });
                  }}
                  className="w-full max-w-[340px]"
                />
              </div>

            </div>

            {/* SECTION: WHY OFFLINE MATTERS INTEL */}
            <div className="py-8 border-t border-white/10">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                
                <div className="md:col-span-5 space-y-4">
                  <div className="p-2 h-fit w-fit rounded-xl bg-white/10 border border-white/20 text-rose-400 backdrop-blur-md">
                    <WifiOff className="w-5 h-5" />
                  </div>
                  <h3 className="text-2xl font-display font-black text-white">
                    "Safety should never depend on the internet."
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed font-sans">
                    Conventional IoT hazard detectors run analyses in external cloud databases and fail when local Wi-Fi drops, power grids trip, or cloud responses lag. AEGIS operates with direct hardware-integrated Edge decision arrays. Even during total utility blackouts, your local shield stays completely online.
                  </p>
                </div>

                <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      title: 'Automatic Battery Isolation',
                      desc: 'Lithium backup cells managed by dedicated BMS charging. Takes over power grid cuts in under 1 microsecond, ensuring 24-hour ongoing active protection.',
                      icon: Battery,
                      color: 'text-emerald-400'
                    },
                    {
                      title: 'Direct Mechanical Coupling',
                      desc: 'Communicates straight with heavy high-torque motorized ball valves and 30A relays without depending on server-side relays or cloud API commands.',
                      icon: Cpu,
                      color: 'text-indigo-300'
                    },
                    {
                      title: 'FreeRTOS Edge Execution',
                      desc: 'Bare-metal, deterministic real-time tasks process sensor lines on-device every millisecond, executing mission-critical trip loops offline.',
                      icon: Layers,
                      color: 'text-amber-400'
                    },
                    {
                      title: 'Dual Wireless Mesh Radio',
                      desc: 'Leverages localized ESP-NOW mesh telemetry. Linked core nodes communicate hazard signals dynamically with zero network dependency.',
                      icon: Smartphone,
                      color: 'text-indigo-400'
                    }
                  ].map((feat, idx) => (
                    <div key={idx} className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 backdrop-blur-md transition-all space-y-2.5 shadow-md">
                      <div className="flex items-center gap-2">
                        <feat.icon className={`w-4 h-4 ${feat.color}`} />
                        <h4 className="text-xs font-display font-extrabold text-white">{feat.title}</h4>
                      </div>
                      <p className="text-[11px] text-slate-300 leading-relaxed font-sans">{feat.desc}</p>
                    </div>
                  ))}
                </div>

              </div>
            </div>

            {/* ROADMAP TIMELINE CAROUSEL */}
            <div className="py-4 border-t border-white/10">
              <div className="text-center space-y-2 mb-10">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">AEGIS CHRONOLOGY</span>
                <h3 className="text-2xl font-display font-black">Official Launch Roadmap</h3>
                <p className="text-xs text-slate-300 max-w-md mx-auto">From conceptual edge hardware validation prototypes to smart city decentralized infrastructure integration.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 text-left">
                {[
                  { year: '2026', step: 'Prototype Build', desc: 'PCB architecture and offline Edge model verification testing.', done: true },
                  { year: '2027', step: 'Residential Launch', desc: 'Direct-to-consumer home gas and electrical panel systems rollout.', done: false },
                  { year: '2028', step: 'Commercial Hubs', desc: 'Tailored safety integration with existing building HVAC controllers.', done: false },
                  { year: '2029', step: 'Industrial Safety', desc: 'Explosion-proof hazardous zone heavy manufacturing terminals.', done: false },
                  { year: '2030', step: 'Electric Vehicles', desc: 'Integrated EV chassis thermal sensor and charge isolation kits.', done: false },
                  { year: '2031', step: 'Smart Cities', desc: 'Decentralized municipal warning telemetry grids.', done: false },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 backdrop-blur-md relative space-y-2 transition-all shadow-md">
                    <span className="text-xs font-mono text-indigo-300 font-black block">{item.year}</span>
                    <h4 className="text-xs font-display font-extrabold text-white">{item.step}</h4>
                    <p className="text-[10px] text-slate-300 leading-relaxed font-sans">{item.desc}</p>
                    {item.done && (
                      <div className="absolute top-3 right-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[7px] font-mono font-bold px-1 rounded uppercase">
                        Current
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* VISUAL ECOSYSTEM MAP DIAGRAM */}
            <div className="py-6 border-t border-white/10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white/5 border border-white/15 rounded-3xl p-8 relative overflow-hidden backdrop-blur-xl shadow-xl">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="lg:col-span-5 space-y-4 text-left">
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">PRODUCT INTEROPERABILITY</span>
                  <h3 className="text-2xl font-display font-black text-white">The AEGIS Connected Ecosystem</h3>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    While the hardware Core performs physical isolation entirely on-premises offline, it pairs seamlessly with the smartphone client for telemetry readouts. In the future, optional cloud predictive indexing and automated field inspections can tie multi-facility nodes together securely.
                  </p>
                </div>

                <div className="lg:col-span-7 flex flex-col sm:flex-row items-center justify-between gap-6 relative p-4 font-mono text-xs">
                  
                  {/* Central Node 1 */}
                  <div className="p-4 rounded-xl bg-white/10 border border-white/20 backdrop-blur-md text-center w-40 shrink-0 shadow-lg">
                    <span className="text-[8px] text-slate-400 block">LOCAL HARDWARE</span>
                    <span className="font-bold text-white block mt-1">AEGIS Core</span>
                    <span className="text-[9px] text-indigo-300">Local Decider</span>
                  </div>

                  {/* Connected Glowing Lines */}
                  <div className="hidden sm:block flex-1 h-0.5 bg-gradient-to-r from-indigo-400 via-slate-700 to-rose-400 relative">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white animate-ping" />
                  </div>

                  {/* Central Node 2 */}
                  <div className="p-4 rounded-xl bg-white/10 border border-white/20 backdrop-blur-md text-center w-40 shrink-0 shadow-lg">
                    <span className="text-[8px] text-slate-400 block">MOBILE INTERFACE</span>
                    <span className="font-bold text-white block mt-1">AEGIS Connect</span>
                    <span className="text-[9px] text-rose-300">Telemetry Stream</span>
                  </div>

                  <div className="hidden sm:block flex-1 h-0.5 bg-gradient-to-r from-rose-400 via-slate-700 to-purple-400 relative">
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-white animate-ping" />
                  </div>

                  {/* Central Node 3 */}
                  <div className="p-4 rounded-xl bg-white/10 border border-white/20 backdrop-blur-md text-center w-40 shrink-0 shadow-lg">
                    <span className="text-[8px] text-slate-400 block">OPTIONAL FUTURE MODULE</span>
                    <span className="font-bold text-white block mt-1">Predictive Safety AI</span>
                    <span className="text-[9px] text-purple-300">Risk Assessment</span>
                  </div>

                </div>
              </div>
            </div>

          </div>
        )}

        {/* 2. EXPERIENCE AEGIS - SIMULATOR LABORATORY */}
        {activeTab === 'experience' && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-left space-y-1">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">INTERACTIVE SIMULATION LAB</span>
              <h2 className="text-3xl font-display font-black text-white">Experience AEGIS Offline Shielding</h2>
              <p className="text-xs text-slate-400 max-w-2xl font-sans">
                Observe the system operate in real-time under high-load hazard scenarios. Choose an environment and click any fault to observe the sensor signal cascade, local Edge logic computing, and physical valve isolation.
              </p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
              
              {/* Left Simulation Laboratory controls */}
              <div className="xl:col-span-8">
                <EmergencySimulation 
                  onStateChange={handleStateChange}
                  onNotificationAdd={handleNotificationAdd}
                  metrics={metrics}
                  deviceStatus={deviceStatus}
                  riskLevel={riskLevel}
                  activeSimulation={activeSimulation}
                />
              </div>

              {/* Right synchronized smartphone and hardware monitor */}
              <div className="xl:col-span-4 space-y-6 flex flex-col items-center">
                <div className="text-center font-mono text-[10px] text-slate-500 uppercase tracking-widest pb-1 border-b border-slate-900 w-full mb-2">
                  Live synchronized smartphone telemetry client
                </div>
                <AegisConnectApp 
                  deviceStatus={deviceStatus}
                  riskLevel={riskLevel}
                  metrics={metrics}
                  activeSimulation={activeSimulation}
                  notifications={notifications}
                  metricHistory={metricHistory}
                  onTriggerSelfTest={triggerSelfTestFromApp}
                />
              </div>

            </div>
          </div>
        )}

        {/* 3. ENGINEERING EXPLORER SECTION */}
        {activeTab === 'engineering' && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-left space-y-1">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">DECONSTRUCTED HARDWARE BLUEPRINTS</span>
              <h2 className="text-3xl font-display font-black text-white font-black">Official Inside-Hardware Deconstruction</h2>
              <p className="text-xs text-slate-400 max-w-2xl font-sans">
                Deconstruct the AEGIS enclosure unit. Click any floating structural component to display its electrical parameters, specifications, and raw physical contributions to the absolute offline security platform.
              </p>
            </div>

            <EngineeringExplorer />
          </div>
        )}

        {/* 4. SMARTPHONE CLIENT APP WALKTHROUGH */}
        {activeTab === 'connect' && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-left space-y-1">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">SOFTWARE APPLICATIONS LAYOUT</span>
              <h2 className="text-3xl font-display font-black text-white">The AEGIS Connect Mobile System</h2>
              <p className="text-xs text-slate-400 max-w-2xl font-sans">
                Run our simulated virtual smartphone client app. Interact with the fingerprint authentication panel, evaluate sensor wave charts, adjust siren volumes, and trigger automated self-diagnostic loops.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              
              {/* Product description block */}
              <div className="md:col-span-7 space-y-6 text-left">
                <div className="space-y-4">
                  <span className="text-xs font-mono text-aegis-cyan font-semibold block">OPERATOR COMPANION APPLICATION</span>
                  <h3 className="text-2xl font-display font-bold text-white">Real-time local safety companion</h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Designed from the ground up for critical facility operators and smart homeowners. Provides immediate notification chimes during hazard triages, records local non-volatile chronological logs, and permits custom sensor sensitivity calibrations safely on-device.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    { title: 'Local Calibration Keys', desc: 'Recalibrate gas thresholds or thermal triggers straight via clean settings toggles.' },
                    { title: 'Biometric Security Tap', desc: 'Secure fingerprint logins ensure only authorized operators can configure or override active relays.' },
                    { title: 'Local Oscilloscope Waveform', desc: 'Review high-resolution wave charts of AC voltage and current loads straight from raw memory buffers.' },
                    { title: 'Monthly Diagnostic Tests', desc: 'Commence simulated physical self-diagnostics directly, ensuring motor gears stay free and healthy.' }
                  ].map((feat, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/10 text-left space-y-1.5 backdrop-blur-md shadow-md">
                      <h4 className="text-xs font-display font-extrabold text-white">{feat.title}</h4>
                      <p className="text-[10.5px] text-slate-300 leading-relaxed font-sans">{feat.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Centered phone mockup */}
              <div className="md:col-span-5 flex justify-center py-4">
                <AegisConnectApp 
                  deviceStatus={deviceStatus}
                  riskLevel={riskLevel}
                  metrics={metrics}
                  activeSimulation={activeSimulation}
                  notifications={notifications}
                  metricHistory={metricHistory}
                  onTriggerSelfTest={triggerSelfTestFromApp}
                />
              </div>

            </div>
          </div>
        )}

        {/* 5. APPLICATIONS FIELD EXAMPLES GRID */}
        {activeTab === 'applications' && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-left space-y-1">
              <span className="text-[9px] font-mono text-slate-400 uppercase tracking-widest block">DEPLOYMENT ENVIRONMENTS</span>
              <h2 className="text-3xl font-display font-black text-white font-black">Industrial and Residential Deployment</h2>
              <p className="text-xs text-slate-300 max-w-2xl font-sans">
                Review the customized layout, monitored hazards, and automated protection capabilities of the AEGIS core safety platform across various commercial facilities.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
              {APPLICATIONS_DATA.map((app, idx) => (
                <div 
                  key={app.id} 
                  className="p-5 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 hover:bg-white/10 backdrop-blur-xl transition-all space-y-4 relative overflow-hidden group shadow-lg"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none transition-opacity group-hover:opacity-100 opacity-50" />
                  
                  {/* Title card */}
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <h4 className="text-sm font-display font-extrabold text-white">{app.name}</h4>
                      <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">FACILITY INTEGRATION</span>
                    </div>
                    <div className="py-1 px-2.5 rounded-lg bg-slate-900 border border-slate-800/80 text-[8px] font-mono font-bold text-aegis-cyan">
                      {app.responseTime}
                    </div>
                  </div>

                  {/* Install location */}
                  <div className="space-y-1 font-mono text-[10px]">
                    <span className="text-slate-500 uppercase text-[8px]">MOUNT ZONE</span>
                    <p className="text-slate-300 font-sans leading-relaxed">{app.where}</p>
                  </div>

                  {/* Hazards monitored */}
                  <div className="space-y-1 font-mono text-[10px]">
                    <span className="text-slate-500 uppercase text-[8px]">MONITORED ANOMALIES</span>
                    <p className="text-slate-300 font-sans leading-relaxed">{app.hazards}</p>
                  </div>

                  {/* Shunt mechanism */}
                  <div className="space-y-1 font-mono text-[10px]">
                    <span className="text-slate-500 uppercase text-[8px]">AUTONOMOUS SHUNT ACTION</span>
                    <p className="text-aegis-cyan font-sans leading-relaxed">{app.protects}</p>
                  </div>

                  {/* Benefit */}
                  <div className="space-y-1 font-mono text-[10px] pt-2 border-t border-slate-900">
                    <span className="text-slate-500 uppercase text-[8px]">PRIMARY BENEFIT</span>
                    <p className="text-slate-400 font-sans leading-relaxed">{app.benefit}</p>
                  </div>

                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. ROADMAP TIMELINE */}
        {activeTab === 'roadmap' && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-left space-y-1">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">OFFICIAL GROWTH MATRIX</span>
              <h2 className="text-3xl font-display font-black text-white">Decentralized Safety Platform Roadmap</h2>
              <p className="text-xs text-slate-400 max-w-2xl font-sans">
                Review the structured chronology of product releases, manufacturing goals, compliance approvals, and strategic partnerships heading toward smart city integration.
              </p>
            </div>

            <div className="relative border-l-2 border-slate-900 ml-4 pl-8 py-4 space-y-12 max-w-3xl mx-auto text-left">
              {[
                { year: 'Q3 2026', step: 'Edge Hardware & PCB Beta', desc: 'Finalizing multilayer isolated FR4 circuit trace topologies. Accomplished localized hardware verification and Edge model evaluations under freeRTOS.', status: 'COMPLETED' },
                { year: 'Q1 2027', step: 'Residential Launch & Solenoid Kits', desc: 'Deploying home consumer-grade kits featuring MQ2 terminals and motorized valve isolation. Initiating direct distribution channels for residential solar backup integrations.', status: 'CURRENT' },
                { year: 'Q4 2028', step: 'Commercial Building Damper Actuators', desc: 'Extending relay outputs to commercial facility management infrastructures. Triggering direct fire damper isolation triggers to arrest toxic smoke dispersion.', status: 'UPCOMING' },
                { year: 'Q2 2029', step: 'Industrial Explosive Zone Certifications', desc: 'Manufacturing specialized rugged wall plates matching Zone-1 explosive atmosphere compliance metrics (ATEX/IECEx certifications).', status: 'UPCOMING' },
                { year: 'Q1 2030', step: 'EV Under-Chassis Core Integrations', desc: 'Partnering with electric vehicle manufactures to deploy integrated thermal monitor loops straight on-board lithium car batteries.', status: 'UPCOMING' },
                { year: 'Q4 2031', step: 'Decentralized Municipal Security Grid', desc: 'Interconnecting multi-facility local networks to exchange autonomous city-wide warning telemetry meshes via robust offline radios.', status: 'FUTURE' }
              ].map((item, idx) => (
                <div key={idx} className="relative space-y-2">
                  <div className="absolute -left-[41px] top-1.5 w-4 h-4 rounded-full bg-[#050816] border-2 border-aegis-cyan flex items-center justify-center">
                    <div className="w-1.5 h-1.5 rounded-full bg-aegis-cyan" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-black text-aegis-cyan">{item.year}</span>
                    <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${
                      item.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      item.status === 'CURRENT' ? 'bg-aegis-cyan/10 text-aegis-cyan border border-aegis-cyan/20' :
                      'bg-slate-900 text-slate-500 border border-slate-800'
                    }`}>
                      {item.status}
                    </span>
                  </div>
                  <h4 className="text-lg font-display font-bold text-white">{item.step}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 7. CONTACT & COMPREHENSIVE INQUIRIES PAGE */}
        {activeTab === 'contact' && (
          <div className="space-y-8 animate-fade-in">
            <div className="text-left space-y-1">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">STRATEGIC COMMUNICATIONS</span>
              <h2 className="text-3xl font-display font-black text-white">Contact the AEGIS Engineering Team</h2>
              <p className="text-xs text-slate-400 max-w-2xl font-sans">
                For commercial partnerships, developer evaluation kits, investor queries, or residential orders, please submit the secure contact dossier below.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Detailed communications dossier info */}
              <div className="lg:col-span-5 space-y-6 text-left">
                <div className="p-6 rounded-3xl bg-slate-950/60 border border-slate-900 space-y-4">
                  <h3 className="text-sm font-display font-bold text-white uppercase tracking-wider">AEGIS CORES COMMUNICATIONS HUB</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Our startup is currently headquartered at the physical technology incubator. Feel free to connect directly via verified developer channels.
                  </p>

                  <div className="space-y-3 pt-2 font-mono text-[10.5px]">
                    <div className="flex items-center gap-3 text-slate-300">
                      <Mail className="w-4 h-4 text-aegis-cyan shrink-0" />
                      <div>
                        <span className="text-[8px] text-slate-500 block uppercase">PRIMARY PRESS & DEVS EMAIL</span>
                        <a href="mailto:vamaravellihaasini@gmail.com" className="hover:text-aegis-cyan transition-colors">vamaravellihaasini@gmail.com</a>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-slate-300">
                      <Phone className="w-4 h-4 text-aegis-cyan shrink-0" />
                      <div>
                        <span className="text-[8px] text-slate-500 block uppercase">AUTHORIZED HOTLINE DIRECT</span>
                        <a href="tel:767423190" className="hover:text-aegis-cyan transition-colors">+91 76742 3190</a>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-slate-300">
                      <MessageSquare className="w-4 h-4 text-aegis-cyan shrink-0" />
                      <div>
                        <span className="text-[8px] text-slate-500 block uppercase">RESPONSE COMMITMENT</span>
                        <span className="text-slate-400 font-sans">&lt;24 hours (including off-grid operators)</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Pre-order terms brief */}
                <div className="p-5 rounded-2xl bg-slate-950/20 border border-dashed border-slate-900 font-sans text-slate-500 text-[10.5px] leading-relaxed">
                  Notice: Developer valuation kits containing experimental MQ2 nodes and 12V motorized actuators are currently dispatched to accredited safety laboratories only. Please declare your accreditation in the Subject field.
                </div>
              </div>

              {/* Secure contact form layout */}
              <div className="lg:col-span-7">
                <form onSubmit={handleContactSubmit} className="p-6 rounded-3xl bg-slate-950/80 border border-slate-900 space-y-4 relative overflow-hidden">
                  
                  {contactSuccess ? (
                    <div className="py-12 text-center space-y-4 font-sans animate-fade-in">
                      <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto" />
                      <div className="space-y-1.5">
                        <h4 className="text-base font-display font-bold text-white">Communications Dossier Received</h4>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          Your authorization credentials and inquiry have been logged into our non-volatile database. An engineer will follow up shortly.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => { playRelayClick(); setContactSuccess(false); }}
                        className="py-1.5 px-4 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 font-mono text-[10px] text-slate-300 transition-all active:scale-95"
                      >
                        SUBMIT NEW ENVELOPE
                      </button>
                    </div>
                  ) : (
                    <>
                      <h4 className="text-xs font-mono text-slate-500 uppercase tracking-widest border-b border-slate-900 pb-2">
                        SECURE INQUIRY ENVELOPE
                      </h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1 text-left">
                          <label className="text-[9px] font-mono text-slate-500 uppercase">Operator / Representative Name</label>
                          <input 
                            type="text" 
                            required
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-sans focus:outline-none focus:border-aegis-cyan"
                            placeholder="Operator name"
                          />
                        </div>
                        <div className="space-y-1 text-left">
                          <label className="text-[9px] font-mono text-slate-500 uppercase">Secure Contact Email</label>
                          <input 
                            type="email" 
                            required
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-sans focus:outline-none focus:border-aegis-cyan"
                            placeholder="operator@company.com"
                          />
                        </div>
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="text-[9px] font-mono text-slate-500 uppercase">Subject of Security Query</label>
                        <input 
                          type="text" 
                          value={contactSub}
                          onChange={(e) => setContactSub(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-sans focus:outline-none focus:border-aegis-cyan"
                          placeholder="e.g. Commercial Evaluation Kit Order"
                        />
                      </div>

                      <div className="space-y-1 text-left">
                        <label className="text-[9px] font-mono text-slate-500 uppercase">Dossier Inquiry Details</label>
                        <textarea 
                          required
                          rows={4}
                          value={contactMsg}
                          onChange={(e) => setContactMsg(e.target.value)}
                          className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 text-xs font-sans focus:outline-none focus:border-aegis-cyan resize-none"
                          placeholder="Please specify your equipment, gas lines, or power isolation requirements..."
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isSubmittingContact}
                        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-aegis-cyan to-blue-500 hover:from-aegis-cyan hover:to-blue-600 text-black text-xs font-bold font-mono tracking-wider transition-all active:scale-95 flex items-center justify-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{isSubmittingContact ? 'SENDING INQUIRY...' : 'TRANSMIT ENCRYPTED MESSAGE'}</span>
                      </button>
                    </>
                  )}

                </form>
              </div>

            </div>
          </div>
        )}

        {/* FAQ ACCORDION SECTION (Common to Home & Tech) */}
        {activeTab === 'home' && (
          <div className="py-8 border-t border-slate-900/80">
            <div className="text-center space-y-2 mb-10">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">COMMONLY ENCOUNTERED TOPICS</span>
              <h3 className="text-2xl font-display font-black">Frequently Answered Queries</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">Understand the details of the offline decision loops and physical couplings.</p>
            </div>

            <div className="max-w-3xl mx-auto space-y-3 text-left font-sans">
              {FAQ_DATA.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div 
                    key={idx} 
                    className="p-4 rounded-2xl bg-slate-950/50 border border-slate-900 hover:border-slate-800/80 transition-all"
                  >
                    <button
                      onClick={() => { playRelayClick(); setOpenFaqIdx(isOpen ? null : idx); }}
                      className="w-full flex items-center justify-between font-display font-bold text-xs text-white uppercase tracking-wider text-left"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown className={`w-4 h-4 text-aegis-cyan transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                    </button>
                    
                    {isOpen && (
                      <p className="text-[11.5px] text-slate-400 leading-relaxed font-sans mt-3 border-t border-slate-900 pt-3">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* FUTURE CUSTOMER PREVIEW TESTIMONIALS */}
        {activeTab === 'home' && (
          <div className="py-8 border-t border-slate-900/80">
            <div className="text-center space-y-2 mb-10">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">VERIFIED OPINIONS</span>
              <h3 className="text-2xl font-display font-black">Future Customer Preview</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">Read what residential owners, factory operators, and commercial kitchen managers expect from autonomous edge systems.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left font-sans text-xs">
              {[
                {
                  quote: "In busy kitchens, gas safety is a continuous anxiety. Knowing that AEGIS shuts down the primary solenoid and boots extraction hoods without waiting for manual human intervention completely redefines commercial kitchen operations.",
                  author: "Executive Chef Marcus Vance",
                  role: "High-pressure wok lines manager"
                },
                {
                  quote: "Our manufacturing floor handles multiple solvent tanks. The integrated current trip shunts and chemical gas relays on the custom AEGIS PCB provide multi-layered offline protection. Safety should never hinge on Wi-Fi stability.",
                  author: "Elena Rostov, Industrial Plant Director",
                  role: "Heavy manufacturing operations"
                },
                {
                  quote: "The battery backup duration and deterministic FreeRTOS execution gave our family absolute reassurance. It shuts physical valves during grid outages instantly. No cloud-based detector comes close.",
                  author: "Dr. David Sterling",
                  role: "Residential off-grid solar owner"
                }
              ].map((test, idx) => (
                <div key={idx} className="p-5 rounded-3xl bg-slate-950/40 border border-slate-900 relative space-y-4">
                  <div className="flex gap-1 text-amber-500">
                    {[1, 2, 3, 4, 5].map((s) => <Star key={s} className="w-3.5 h-3.5 fill-current" />)}
                  </div>
                  <p className="text-slate-300 leading-relaxed italic">"{test.quote}"</p>
                  <div className="pt-2 border-t border-slate-900/50">
                    <h5 className="font-display font-extrabold text-white">{test.author}</h5>
                    <span className="text-[9px] font-mono text-slate-500 uppercase">{test.role}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </main>

      {/* COMPREHENSIVE FOOTER */}
      <footer className="bg-slate-950 border-t border-slate-900/80 py-12 text-xs text-slate-500 select-none">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-8 text-left">
          
          {/* Logo brand brief */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2 text-white">
              <Shield className="w-5 h-5 text-aegis-cyan" />
              <span className="font-display font-black tracking-wider">AEGIS CORES</span>
            </div>
            <p className="max-w-xs font-sans text-[11px] leading-relaxed">
              Autonomous Emergency Guardian Intelligence System. Engineering physical, offline safety platforms to prevent hazards before they become disasters.
            </p>
            <div className="text-[9px] font-mono text-slate-600 uppercase tracking-widest">
              Protecting Lives. Preventing Hazards. Automatically.
            </div>
          </div>

          {/* Quick links columns */}
          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div className="space-y-2 font-mono">
              <h5 className="text-[9px] text-slate-400 uppercase tracking-wider font-extrabold">Ecosystem</h5>
              <ul className="space-y-1.5 font-sans text-[11px]">
                <li><button onClick={() => { playRelayClick(); setActiveTab('home'); }} className="hover:text-white transition-colors">Home Landing</button></li>
                <li><button onClick={() => { playRelayClick(); setActiveTab('experience'); }} className="hover:text-white transition-colors">Experience Lab</button></li>
                <li><button onClick={() => { playRelayClick(); setActiveTab('engineering'); }} className="hover:text-white transition-colors">Engineering View</button></li>
              </ul>
            </div>

            <div className="space-y-2 font-mono">
              <h5 className="text-[9px] text-slate-400 uppercase tracking-wider font-extrabold">Deployment</h5>
              <ul className="space-y-1.5 font-sans text-[11px]">
                <li><button onClick={() => { playRelayClick(); setActiveTab('applications'); }} className="hover:text-white transition-colors">Smart Homes</button></li>
                <li><button onClick={() => { playRelayClick(); setActiveTab('applications'); }} className="hover:text-white transition-colors">Commercial Kitchens</button></li>
                <li><button onClick={() => { playRelayClick(); setActiveTab('applications'); }} className="hover:text-white transition-colors">Heavy Factories</button></li>
              </ul>
            </div>

            <div className="space-y-2 font-mono">
              <h5 className="text-[9px] text-slate-400 uppercase tracking-wider font-extrabold">Strategic</h5>
              <ul className="space-y-1.5 font-sans text-[11px]">
                <li><button onClick={() => { playRelayClick(); setActiveTab('roadmap'); }} className="hover:text-white transition-colors">Timeline Roadmap</button></li>
                <li><button onClick={() => { playRelayClick(); setActiveTab('contact'); }} className="hover:text-white transition-colors">Dev Contact Hub</button></li>
              </ul>
            </div>
          </div>

        </div>

        {/* Absolute bottom copyright */}
        <div className="max-w-7xl mx-auto px-6 border-t border-slate-900/50 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10.5px]">
          <span>© 2026 AEGIS CORES Inc. All rights reserved.</span>
          <div className="flex gap-4 font-mono text-[9px]">
            <span>IP54 COMPLIANT</span>
            <span>SIL-3 GRADE</span>
            <span>OFFLINE EDGE-AI</span>
          </div>
        </div>
      </footer>

      {/* Floating customer support Chatbot */}
      <AegisChatbot />

    </div>
  );
}
