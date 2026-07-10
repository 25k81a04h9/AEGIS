import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, RotateCcw, AlertTriangle, ShieldAlert, 
  Wind, Zap, Shield, HelpCircle, Activity,
  Home, Flame, CookingPot, Factory, Warehouse, Car, 
  Droplet, Sliders, Volume2, ShieldCheck, CheckCircle
} from 'lucide-react';
import { AegisStatus, SimulationType, EnvironmentId, SimulatedEnvironment } from '../types';
import { ENVIRONMENTS } from '../data';
import { 
  startGasLeakSound, stopGasLeakSound, playRelayClick, 
  playMotorSound, startFanHum, stopFanHum, playAlarmBeep, 
  playSuccessChime, playNotificationChime, speakGuidance 
} from '../utils/audio';

interface EmergencySimulationProps {
  onStateChange: (status: AegisStatus, risk: number, metrics: any, activeSim: SimulationType | null) => void;
  onNotificationAdd: (noti: any) => void;
  metrics: {
    gas: number;
    temp: number;
    voltage: number;
    current: number;
    battery: number;
  };
  deviceStatus: AegisStatus;
  riskLevel: number;
  activeSimulation: SimulationType | null;
}

export default function EmergencySimulation({
  onStateChange,
  onNotificationAdd,
  metrics,
  deviceStatus,
  riskLevel,
  activeSimulation,
}: EmergencySimulationProps) {
  const [selectedEnv, setSelectedEnv] = useState<EnvironmentId>('home');
  const [simulationStep, setSimulationStep] = useState<number>(0);
  const [simulationLog, setSimulationLog] = useState<string[]>([]);
  const [simRunning, setSimRunning] = useState<boolean>(false);
  const [waterLevel, setWaterLevel] = useState<number>(0);
  const [isSparking, setIsSparking] = useState<boolean>(false);
  const [fanSpins, setFanSpins] = useState<boolean>(false);
  const [valveClosed, setValveClosed] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number | null>(null);

  // Keep track of particle streams for canvas rendering
  const particles = useRef<any[]>([]);

  const envData = ENVIRONMENTS.find(e => e.id === selectedEnv) || ENVIRONMENTS[0];

  // Particle simulation loop on standard HTML5 canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      canvas.width = canvas.parentElement?.clientWidth || 500;
      canvas.height = 240;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Render schematic layout background
      ctx.fillStyle = '#07090e';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      // Grid lines
      ctx.strokeStyle = 'rgba(255, 157, 0, 0.03)';
      ctx.lineWidth = 1;
      for (let i = 0; i < canvas.width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
      }
      for (let i = 0; i < canvas.height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(canvas.width, i);
        ctx.stroke();
      }

      // 1. Draw standard blueprint border & structural outline
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 1;
      ctx.strokeRect(15, 15, canvas.width - 30, canvas.height - 30);

      // Label current facility blueprint details
      ctx.font = '8px JetBrains Mono';
      ctx.fillStyle = 'rgba(100, 116, 139, 0.7)';
      ctx.fillText(`ZONE PLANNER: ${envData.name.toUpperCase()}`, 25, 28);
      ctx.fillText(`EDGE CONTROLLER: AEGIS DISASTER SYSTEM`, 25, 38);

      const sceneWidth = canvas.width - 160;

      // -------------------------------------------------------------
      // SCENE DRAWING BY ENVIRONMENT ID
      // -------------------------------------------------------------

      if (selectedEnv === 'kitchen') {
        // --- 1. COMMERCIAL RESTAURANT KITCHEN SCENE ---
        // Draw stainless steel kitchen island
        ctx.fillStyle = '#334155';
        ctx.fillRect(40, 135, 160, 8);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(45, 143, 150, 25); // cabinets below
        
        // Draw stove knobs
        ctx.fillStyle = '#64748b';
        for (let k = 0; k < 5; k++) {
          ctx.beginPath();
          ctx.arc(55 + k * 32, 148, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        // LPG Gas cylinder supply room on far left
        ctx.fillStyle = '#dc2626'; // High pressure LPG Red
        ctx.beginPath();
        ctx.arc(35, 125, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(25, 125, 20, 43);
        ctx.fillStyle = '#475569'; // cap
        ctx.fillRect(30, 111, 10, 4);
        ctx.fillStyle = '#fff';
        ctx.font = '7px Space Grotesk';
        ctx.fillText('LPG', 28, 135);
        ctx.fillText('GAS', 28, 144);

        // Gas pipelines running along countertops to stove burners
        ctx.strokeStyle = '#b45309'; // Copper piping
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(35, 150);
        ctx.lineTo(70, 150);
        ctx.lineTo(70, 132);
        ctx.lineTo(135, 132);
        ctx.stroke();

        // Motorized physical shutoff valve inline
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(60, 140, 20, 15);
        ctx.strokeStyle = '#475569';
        ctx.strokeRect(60, 140, 20, 15);
        ctx.fillStyle = valveClosed ? '#ef4444' : '#10b981';
        ctx.beginPath();
        ctx.arc(70, 147, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '6px JetBrains Mono';
        ctx.fillText(valveClosed ? 'SHUT' : 'OPEN', 60, 163);

        // Stove Burner grate on countertop
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 2;
        ctx.strokeRect(110, 127, 50, 8);

        // Cooking Pot with lid
        ctx.fillStyle = '#64748b'; // Brushed aluminum pot
        ctx.fillRect(118, 105, 34, 22);
        ctx.fillStyle = '#94a3b8'; // Lid
        ctx.fillRect(115, 101, 40, 4);
        ctx.fillRect(132, 97, 6, 4); // handle
        // Handles on pot sides
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(114, 112, 4, 6);
        ctx.strokeRect(152, 112, 4, 6);

        // Overhead Exhaust Vent Hood
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.moveTo(105, 40);
        ctx.lineTo(165, 40);
        ctx.lineTo(155, 62);
        ctx.lineTo(115, 62);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.stroke();

        // Extraction Fan housing inside hood
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(135, 51, 9, 0, Math.PI * 2);
        ctx.fill();

        // Rotating blades
        ctx.save();
        ctx.translate(135, 51);
        if (fanSpins) {
          ctx.rotate((Date.now() / 90) % (Math.PI * 2));
        }
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.8;
        for (let j = 0; j < 4; j++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, 7);
          ctx.stroke();
          ctx.rotate(Math.PI / 2);
        }
        ctx.restore();
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '6px Space Grotesk';
        ctx.fillText('EXHAUST FAN', 112, 34);

        // CHEF REMY (Responsive character expression!)
        const panic = simRunning && simulationStep < 4;
        
        // Body (White culinary coat)
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(215, 120, 20, 36);
        // Red chef necktie
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(215, 117, 20, 3);
        // Peach Head
        ctx.fillStyle = '#fed7aa';
        ctx.beginPath();
        ctx.arc(225, 109, 8, 0, Math.PI * 2);
        ctx.fill();

        // Tall white fluffy chef's hat
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(217, 85, 16, 12);
        ctx.beginPath();
        ctx.arc(225, 85, 10, 0, Math.PI * 2);
        ctx.fill();

        // Chef eyes and hands
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 3;
        
        if (panic) {
          // Panicked expression (wide eyes, worried mouth)
          ctx.font = 'bold 7px Courier New';
          ctx.fillText('O_O', 219, 111);
          
          // Raising hands up in distress
          ctx.beginPath();
          ctx.moveTo(215, 124);
          ctx.lineTo(205, 110); // left arm flailing
          ctx.moveTo(235, 124);
          ctx.lineTo(245, 110); // right arm flailing
          ctx.stroke();

          // Smoke panic dialog bubble
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(210, 56, 46, 16);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 6px Space Grotesk';
          ctx.fillText('GAS LEAK!', 214, 66);
        } else {
          // Relieved expression
          ctx.font = 'bold 7px Courier New';
          ctx.fillText('^.^', 219, 110);
          ctx.beginPath();
          ctx.arc(225, 111, 2.5, 0, Math.PI);
          ctx.stroke();

          // Relaxed resting arms
          ctx.beginPath();
          ctx.moveTo(215, 124);
          ctx.lineTo(210, 138); // left arm down
          ctx.moveTo(235, 124);
          ctx.lineTo(240, 138); // right arm down
          ctx.stroke();
        }
        
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 7px Space Grotesk';
        ctx.fillText('CHEF REMY', 211, 164);
      }
      
      else if (selectedEnv === 'ev_garage') {
        // --- 2. ELECTRIC VEHICLE GARAGE ---
        // Draw high-speed charging post
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(35, 95, 16, 68);
        ctx.strokeStyle = '#00d4ff';
        ctx.strokeRect(35, 95, 16, 68);
        
        // Charger terminal visual indicator lamp
        ctx.fillStyle = (simRunning && simulationStep < 4) ? '#ef4444' : '#00d4ff';
        ctx.fillRect(39, 101, 8, 4);

        ctx.fillStyle = '#cbd5e1';
        ctx.font = '5px JetBrains Mono';
        ctx.fillText('AEGIS 22K', 32, 172);

        // Draw modern EV car profile (x=80 to x=215, y=110 to y=170)
        // Wheels
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.arc(105, 161, 13, 0, Math.PI * 2);
        ctx.arc(180, 161, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#64748b'; // metallic rims
        ctx.beginPath();
        ctx.arc(105, 161, 6, 0, Math.PI * 2);
        ctx.arc(180, 161, 6, 0, Math.PI * 2);
        ctx.fill();

        // Car chassis (streamlined luxury sports sedan profile)
        ctx.fillStyle = '#1d4ed8'; // Cobalt Blue
        ctx.beginPath();
        ctx.moveTo(70, 156); // bumper
        ctx.lineTo(82, 139); // hood
        ctx.lineTo(110, 139);
        ctx.lineTo(132, 122); // windshield
        ctx.lineTo(172, 122); // roof
        ctx.lineTo(195, 139); // rear window
        ctx.lineTo(212, 139); // spoiler
        ctx.lineTo(212, 156); 
        ctx.lineTo(70, 156);
        ctx.closePath();
        ctx.fill();

        // Windows
        ctx.fillStyle = '#bae6fd';
        ctx.beginPath();
        ctx.moveTo(133, 126);
        ctx.lineTo(152, 126);
        ctx.lineTo(152, 137);
        ctx.lineTo(124, 137);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(156, 126);
        ctx.lineTo(170, 126);
        ctx.lineTo(183, 137);
        ctx.lineTo(156, 137);
        ctx.closePath();
        ctx.fill();

        // Transparent highlighted under-floor Battery Pack cutaway
        ctx.fillStyle = '#090d16';
        ctx.fillRect(115, 146, 55, 9);
        ctx.strokeStyle = (simRunning && simulationStep < 4) ? '#ef4444' : '#10b981';
        ctx.lineWidth = 1.2;
        ctx.strokeRect(115, 146, 55, 9);

        // Render cell status inside pack
        for (let b = 0; b < 5; b++) {
          ctx.fillStyle = (simRunning && simulationStep < 4) ? `rgba(239, 68, 68, ${0.4 + Math.random() * 0.5})` : '#059669';
          ctx.fillRect(117 + b * 11, 148, 8, 5);
        }
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 5px JetBrains Mono';
        ctx.fillText('LI-ION CORE', 119, 143);

        // Charger cable linked from fast charger post to car port
        ctx.strokeStyle = (simRunning && simulationStep < 4) ? '#fbbf24' : 'rgba(100, 116, 139, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(47, 120);
        ctx.bezierCurveTo(58, 125, 62, 146, 75, 144);
        ctx.stroke();

        // High voltage Interlock contactor switch block
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(52, 45, 45, 18);
        ctx.strokeStyle = '#475569';
        ctx.strokeRect(52, 45, 45, 18);
        ctx.fillStyle = valveClosed ? '#ef4444' : '#10b981';
        ctx.font = 'bold 5.5px JetBrains Mono';
        ctx.fillText(valveClosed ? 'EV-CONTACTOR: OPEN' : 'EV-CONTACTOR: ON', 54, 56);

        // Concentric temperature danger ripples from battery pack
        if (simRunning && simulationStep < 4) {
          ctx.strokeStyle = 'rgba(239, 68, 68, 0.5)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          const waveRadius = 20 + (Date.now() / 12) % 25;
          ctx.arc(142, 150, waveRadius, Math.PI, 0);
          ctx.stroke();
          
          ctx.fillStyle = '#ef4444';
          ctx.font = 'bold 8px Space Grotesk';
          ctx.fillText('EV RUNAWAY HEAT!', 105, 90);
        }
      }
      
      else if (selectedEnv === 'factory') {
        // --- 3. INDUSTRIAL FACTORY FLOOR ---
        // Large chemical process vessel tank
        ctx.fillStyle = '#334155'; // metal sheet plating
        ctx.fillRect(40, 55, 60, 112);
        // Tank details, legs, cap
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(48, 47, 44, 8);
        ctx.fillRect(45, 167, 8, 12);
        ctx.fillRect(87, 167, 8, 12);

        // Sight glass vertical liquid level tube
        ctx.fillStyle = '#020617';
        ctx.fillRect(85, 70, 8, 85);
        // Purple toxic chemical level inside sight glass
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(85, 95, 8, 60);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 7px Space Grotesk';
        ctx.fillText('ACETONE VESSEL', 42, 67);
        ctx.fillText('T-102 SECURE', 42, 76);

        // Steel pipe running from solvent vessel
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(100, 135);
        ctx.lineTo(165, 135);
        ctx.lineTo(165, 172);
        ctx.stroke();

        // Actuating isolation valve block
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(116, 126, 22, 18);
        ctx.strokeStyle = '#475569';
        ctx.strokeRect(116, 126, 22, 18);
        ctx.fillStyle = valveClosed ? '#ef4444' : '#10b981';
        ctx.beginPath();
        ctx.arc(127, 135, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '5.5px JetBrains Mono';
        ctx.fillText('PUMP-LOCK', 112, 120);

        // Mechanical circular gauge meter
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(150, 135, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(150, 135);
        if (simRunning && simulationStep < 4) {
          ctx.lineTo(150, 130); // needle warnings up
        } else {
          ctx.lineTo(155, 135); // normal status needle right
        }
        ctx.stroke();

        // Massive industrial wall exhaust fan
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(205, 80, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#f59e0b'; // hazard grid lines
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.save();
        ctx.translate(205, 80);
        if (fanSpins) {
          ctx.rotate((Date.now() / 70) % (Math.PI * 2));
        }
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 3;
        for (let j = 0; j < 4; j++) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, 16);
          ctx.stroke();
          ctx.rotate(Math.PI / 2);
        }
        ctx.restore();
        ctx.fillStyle = '#94a3b8';
        ctx.font = '7px Space Grotesk';
        ctx.fillText('PLC VENT UNIT', 178, 52);
      }
      
      else if (selectedEnv === 'warehouse') {
        // --- 4. LOGISTICS WAREHOUSE ---
        // Industrial storage rack layout
        ctx.strokeStyle = '#f97316'; // rack pillars
        ctx.lineWidth = 3;
        ctx.strokeRect(30, 50, 135, 120);
        ctx.beginPath();
        ctx.moveTo(30, 110);
        ctx.lineTo(165, 110);
        ctx.stroke();

        // Pallets and crates
        ctx.fillStyle = '#d97706'; // pallets
        ctx.fillRect(38, 105, 34, 4);
        ctx.fillRect(88, 105, 34, 4);
        ctx.fillRect(38, 165, 34, 4);
        ctx.fillRect(88, 165, 34, 4);

        ctx.fillStyle = '#78350f'; // cargo boxes
        ctx.fillRect(42, 75, 26, 30);
        ctx.fillRect(92, 75, 26, 30);
        ctx.fillRect(42, 135, 26, 30);
        ctx.fillRect(92, 135, 26, 30);

        ctx.fillStyle = '#fff';
        ctx.font = 'bold 6.5px Space Grotesk';
        ctx.fillText('STORAGE GRID SHELF D-5', 32, 45);

        // Safety Yellow Forklift charging on battery column
        ctx.fillStyle = '#eab308';
        ctx.fillRect(150, 128, 42, 30);
        ctx.fillStyle = '#0f172a'; // wheels
        ctx.beginPath();
        ctx.arc(159, 158, 8, 0, Math.PI * 2);
        ctx.arc(184, 158, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e293b'; // forklift canopy cage
        ctx.strokeRect(165, 95, 22, 33);
        
        // Fork prongs
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(150, 115);
        ctx.lineTo(150, 158);
        ctx.lineTo(138, 158);
        ctx.lineTo(138, 152);
        ctx.stroke();

        // Ceiling mounted dry chemical fire suppressor head
        ctx.fillStyle = '#475569';
        ctx.fillRect(90, 20, 25, 10);
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(102, 30, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '6px Space Grotesk';
        ctx.fillText('SAFETY NOZZLE V4', 76, 14);
      }
      
      else if (selectedEnv === 'home') {
        // --- 5. MODERN SMART HOME ---
        // Modern sofa (living room)
        ctx.fillStyle = '#0891b2';
        ctx.fillRect(85, 128, 65, 24);
        ctx.fillStyle = '#0e7490';
        ctx.fillRect(80, 135, 5, 18);
        ctx.fillRect(150, 135, 5, 18);
        ctx.fillStyle = '#155e75';
        ctx.fillRect(90, 118, 55, 10);

        // Wall mounted television screen
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(90, 60, 55, 34);
        ctx.strokeStyle = '#475569';
        ctx.strokeRect(90, 60, 55, 34);
        if (!simRunning || deviceStatus === 'SAFE') {
          ctx.fillStyle = 'rgba(6, 182, 212, 0.08)';
          ctx.fillRect(92, 62, 51, 30);
          ctx.fillStyle = '#cbd5e1';
          ctx.font = 'bold 5.5px Space Grotesk';
          ctx.fillText('SYSTEM SAFE', 101, 79);
        }

        // Fireplace gas hearth (left side)
        ctx.fillStyle = '#334155';
        ctx.fillRect(25, 95, 42, 68);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(29, 110, 34, 48);
        ctx.fillStyle = '#fff';
        ctx.font = '6px Space Grotesk';
        ctx.fillText('GAS HEARTH', 27, 105);

        // Lithium energy storage cabinet (Utility room, right side)
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(180, 55, 25, 108);
        ctx.strokeStyle = '#10b981';
        ctx.strokeRect(180, 55, 25, 108);
        // cells
        for (let s = 0; s < 4; s++) {
          ctx.fillStyle = '#10b981';
          ctx.fillRect(184, 64 + s * 23, 17, 12);
        }
        ctx.fillStyle = '#94a3b8';
        ctx.font = 'bold 5px JetBrains Mono';
        ctx.fillText('BATTERY WALL', 172, 48);

        // Sub-floor gas regulator pipeline
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(10, 168);
        ctx.lineTo(205, 168);
        ctx.stroke();
      }

      // -------------------------------------------------------------
      // WATER LEVEL OVERLAY RENDERER (Floor Flooding)
      // -------------------------------------------------------------
      if (waterLevel > 0) {
        ctx.fillStyle = selectedEnv === 'factory' ? 'rgba(168, 85, 247, 0.22)' : 'rgba(59, 130, 246, 0.25)';
        ctx.fillRect(15, canvas.height - 15 - waterLevel, sceneWidth - 15, waterLevel);
        
        ctx.fillStyle = selectedEnv === 'factory' ? '#c084fc' : '#60a5fa';
        ctx.font = 'bold 7px JetBrains Mono';
        ctx.fillText(`FLOOR WATER SENSOR: ${waterLevel.toFixed(0)}mm`, 25, canvas.height - 22);
      }

      // -------------------------------------------------------------
      // ELECTRICAL SPARK FLAME OVERLAY
      // -------------------------------------------------------------
      if (isSparking) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        
        const sparkX = selectedEnv === 'ev_garage' ? 75 : 55;
        const sparkY = selectedEnv === 'ev_garage' ? 144 : 115;
        
        ctx.moveTo(sparkX, sparkY);
        ctx.lineTo(sparkX - 8 + Math.random() * 16, sparkY - 15 + Math.random() * 10);
        ctx.lineTo(sparkX + Math.random() * 8, sparkY);
        ctx.stroke();

        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 7px JetBrains Mono';
        ctx.fillText('⚡ ARC FAULT', sparkX - 10, sparkY - 22);
      }

      // -------------------------------------------------------------
      // AEGIS LOCAL SAFETY CENTER DEVICE (Box on Wall - Right Side)
      // -------------------------------------------------------------
      const boxX = canvas.width - 135;
      
      // Draw outer aluminum mounting chassis
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(boxX, 35, 115, 160);
      ctx.strokeStyle = '#ff9d00'; // Modern High-Performance Safety Amber
      ctx.lineWidth = 2.5;
      ctx.strokeRect(boxX, 35, 115, 160);

      // Bevel corners or screw mount dots
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(boxX + 6, 41, 1.8, 0, Math.PI * 2);
      ctx.arc(boxX + 109, 41, 1.8, 0, Math.PI * 2);
      ctx.arc(boxX + 6, 189, 1.8, 0, Math.PI * 2);
      ctx.arc(boxX + 109, 189, 1.8, 0, Math.PI * 2);
      ctx.fill();

      // LCD Screen Inside Box
      ctx.fillStyle = '#07090e';
      ctx.fillRect(boxX + 10, 52, 95, 45);
      ctx.strokeStyle = 'rgba(255,157,0,0.15)';
      ctx.lineWidth = 1;
      ctx.strokeRect(boxX + 10, 52, 95, 45);

      // Text status display in LCD Screen
      ctx.font = 'bold 7px JetBrains Mono';
      ctx.fillStyle = deviceStatus === 'SAFE' ? '#10b981' : deviceStatus === 'ANALYZING' ? '#f59e0b' : '#ef4444';
      ctx.fillText(`STATUS: ${deviceStatus}`, boxX + 16, 65);
      
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.font = '6px JetBrains Mono';
      ctx.fillText(`RISK METRIC: ${riskLevel}%`, boxX + 16, 75);
      
      // Secondary telemetry specs scrolling inside OLED Screen
      ctx.fillStyle = '#ff9d00';
      ctx.font = '5.5px JetBrains Mono';
      if (deviceStatus === 'SAFE') {
        ctx.fillText('⚡ SHIELD: STANDBY', boxX + 16, 86);
      } else if (deviceStatus === 'ANALYZING' || deviceStatus === 'WARNING') {
        ctx.fillText('⚙ FILTERING SIGNAL', boxX + 16, 86);
      } else {
        ctx.fillText('☠ SHUNT TRIPPED', boxX + 16, 86);
      }

      // High-luminance diagnostic LED indicator lens
      ctx.fillStyle = '#111520';
      ctx.beginPath();
      ctx.arc(boxX + 57, 125, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Dynamic LED status glows (Breathe / pulse effects using radial curves)
      const ledColor = deviceStatus === 'SAFE' ? '#10b981' : deviceStatus === 'ANALYZING' ? '#f59e0b' : '#ef4444';
      const glowGrad = ctx.createRadialGradient(boxX + 57, 125, 2, boxX + 57, 125, 12);
      glowGrad.addColorStop(0, '#ffffff');
      glowGrad.addColorStop(0.3, ledColor);
      glowGrad.addColorStop(1, 'rgba(0,0,0,0.5)');
      
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(boxX + 57, 125, 10, 0, Math.PI * 2);
      ctx.fill();

      // Unit subtitle label
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 8px Space Grotesk';
      ctx.fillText('AEGIS CONTROL HUB', boxX + 15, 168);
      ctx.font = '5px JetBrains Mono';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('LOCAL OFFLINE BRAIN', boxX + 27, 178);

      // -------------------------------------------------------------
      // ACTUATION CONTROL SIGNAL WIRES (Linking Device to Equipment)
      // -------------------------------------------------------------
      // Draw wires running out from the left wall of AEGIS controller
      ctx.strokeStyle = 'rgba(255, 157, 0, 0.25)';
      ctx.lineWidth = 1.5;
      
      // Wire 1: to mechanical isolation valve/contactor
      ctx.beginPath();
      ctx.moveTo(boxX, 120);
      ctx.lineTo(sceneWidth - 50, 120);
      ctx.lineTo(sceneWidth - 50, selectedEnv === 'ev_garage' ? 63 : 135);
      ctx.lineTo(selectedEnv === 'ev_garage' ? 97 : selectedEnv === 'factory' ? 138 : 80, selectedEnv === 'ev_garage' ? 63 : 135);
      ctx.stroke();

      // Wire 2: to exhaust fan extraction system
      ctx.beginPath();
      ctx.moveTo(boxX, 100);
      ctx.lineTo(sceneWidth - 80, 100);
      ctx.lineTo(sceneWidth - 80, selectedEnv === 'kitchen' ? 52 : 80);
      ctx.lineTo(selectedEnv === 'kitchen' ? 150 : 205, selectedEnv === 'kitchen' ? 52 : 80);
      ctx.stroke();

      // Travelling Signal Command Pulses on the wires to show active feedback intervention
      if (simRunning && simulationStep >= 3) {
        const pulseRatio = ((Date.now() / 6) % 150) / 150;
        
        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = 6;
        ctx.shadowColor = '#ff9d00';

        // Signal 1 pulse travelling along wire
        ctx.beginPath();
        const pulseX1 = boxX - (boxX - (selectedEnv === 'ev_garage' ? 97 : selectedEnv === 'factory' ? 138 : 80)) * pulseRatio;
        ctx.arc(pulseX1, 120, 3, 0, Math.PI * 2);
        ctx.fill();

        // Signal 2 pulse travelling along wire to fan
        ctx.beginPath();
        const pulseX2 = boxX - (boxX - (selectedEnv === 'kitchen' ? 150 : 205)) * pulseRatio;
        ctx.arc(pulseX2, 100, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0; // reset
      }

      // Draw particle dynamics with backwards-loop splicing to avoid index skipping
      for (let index = particles.current.length - 1; index >= 0; index--) {
        const p = particles.current[index];
        if (!p) continue;
        
        p.x += p.vx;
        p.y += p.vy;
        p.life -= p.decay;

        // Gravity or rising effects based on hazard
        if (p.type === 'smoke' || p.type === 'fire') {
          p.vy -= 0.04; // rises up
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();

        // Recycle or prune dead particles safely
        if (p.life <= 0) {
          if (simRunning) {
            particles.current[index] = createParticle(p.type);
          } else if (p.type === 'gas' && metrics.gas > 10) {
            particles.current[index] = createParticle('gas');
          } else if (p.type === 'fire' && metrics.temp > 45) {
            particles.current[index] = createParticle('fire');
          } else {
            particles.current.splice(index, 1);
          }
        }
      }

      // Automatically seed new particles to sustain slider-based hazard levels
      if (!simRunning) {
        if (metrics.gas > 10 && particles.current.filter(p => p.type === 'gas').length < Math.floor(metrics.gas * 0.5)) {
          particles.current.push(createParticle('gas'));
        }
        if (metrics.temp > 45 && particles.current.filter(p => p.type === 'fire').length < Math.floor((metrics.temp - 45) * 0.5)) {
          particles.current.push(createParticle('fire'));
        }
      }

      // Draw glowing interactive sensor feedback line
      if (simRunning && simulationStep >= 2) {
        ctx.strokeStyle = 'rgba(255, 157, 0, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(110, 145);
        ctx.lineTo(canvas.width - 120, 145);
        ctx.stroke();
        ctx.setLineDash([]);
        
        // Signal pulse traveling
        const pulseX = 110 + ((Date.now() / 4) % (canvas.width - 230));
        ctx.beginPath();
        ctx.arc(pulseX, 145, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ff9d00';
        ctx.fill();
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#ff9d00';
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [selectedEnv, simRunning, waterLevel, isSparking, fanSpins, valveClosed, deviceStatus, riskLevel, metrics]);

  // Create single customized particle helper
  const createParticle = (type: string) => {
    const canvas = canvasRef.current;
    let startX = 75;
    let startY = 140;
    
    // Set starting coordinate based on selected environment & simulation type
    if (selectedEnv === 'kitchen') {
      startX = 135; // Position of the stove cooking pot
      startY = 120;
    } else if (selectedEnv === 'ev_garage') {
      if (type === 'fire' || type === 'smoke') {
        startX = 142; // Car battery pack under chassis
        startY = 148;
      } else {
        startX = 75; // Charger port area
        startY = 140;
      }
    } else if (selectedEnv === 'factory') {
      startX = 135; // Solvent pipe lock area
      startY = 135;
    } else if (selectedEnv === 'home') {
      startX = 45; // Fireplace gas hearth heater vents
      startY = 130;
    } else if (selectedEnv === 'warehouse') {
      startX = 171; // Forklift chassis battery area
      startY = 145;
    }
    
    switch (type) {
      case 'gas':
        return {
          x: startX + (Math.random() * 20 - 10),
          y: startY + (Math.random() * 20 - 10),
          vx: Math.random() * 1.5 + 0.5,
          vy: Math.random() * 0.8 - 0.4,
          size: Math.random() * 8 + 3,
          color: `rgba(52, 211, 153, ${Math.random() * 0.3 + 0.1})`, // Greenish vapor
          life: 1.0,
          decay: Math.random() * 0.01 + 0.005,
          type
        };
      case 'smoke':
        return {
          x: startX + (Math.random() * 30 - 15),
          y: startY,
          vx: Math.random() * 1.0 - 0.5,
          vy: Math.random() * -1.0 - 0.5,
          size: Math.random() * 14 + 6,
          color: `rgba(148, 163, 184, ${Math.random() * 0.4 + 0.1})`, // Thick gray smoke
          life: 1.0,
          decay: Math.random() * 0.008 + 0.004,
          type
        };
      case 'fire':
        return {
          x: startX + (Math.random() * 16 - 8),
          y: startY,
          vx: Math.random() * 0.8 - 0.4,
          vy: Math.random() * -1.8 - 0.5,
          size: Math.random() * 10 + 4,
          color: `rgba(${220 + Math.random() * 35}, ${100 + Math.random() * 100}, 0, ${Math.random() * 0.7 + 0.2})`, // Flame orange/yellow
          life: 1.0,
          decay: Math.random() * 0.02 + 0.01,
          type
        };
      case 'chemical':
        return {
          x: startX + (Math.random() * 20 - 10),
          y: startY,
          vx: Math.random() * 1.2 + 0.4,
          vy: Math.random() * -0.5 - 0.2,
          size: Math.random() * 7 + 2,
          color: `rgba(168, 85, 247, ${Math.random() * 0.3 + 0.15})`, // Purple chemical vapor
          life: 1.0,
          decay: Math.random() * 0.012 + 0.006,
          type
        };
      default:
        return {
          x: startX,
          y: startY,
          vx: Math.random() * 2 - 1,
          vy: Math.random() * 2 - 1,
          size: 4,
          color: 'rgba(255,255,255,0.2)',
          life: 1.0,
          decay: 0.02,
          type
        };
    }
  };

  // Populate particles array to start simulation
  const startParticles = (type: string) => {
    particles.current = [];
    for (let i = 0; i < 40; i++) {
      particles.current.push(createParticle(type));
    }
  };

  const clearSimulationStates = () => {
    stopGasLeakSound();
    stopFanHum();
    setSimRunning(false);
    setSimulationStep(0);
    setWaterLevel(0);
    setIsSparking(false);
    setFanSpins(false);
    setValveClosed(false);
    particles.current = [];
    onStateChange('SAFE', 0, { gas: 0, temp: 24, voltage: 230, current: 2.1, battery: 96 }, null);
  };

  // Synchronize mechanical actuators (valve, fans) with live deviceStatus in Real-Time
  useEffect(() => {
    if (deviceStatus === 'CRITICAL' || deviceStatus === 'WARNING') {
      setValveClosed(true);
      setFanSpins(true);
      startFanHum();
    } else {
      if (!simRunning) {
        setValveClosed(false);
        setFanSpins(false);
        stopFanHum();
      }
    }
  }, [deviceStatus, simRunning]);

  const getUnit = (name: string) => {
    switch (name) {
      case 'gas': return '%';
      case 'temp': return '°C';
      case 'voltage': return 'V';
      case 'current': return 'A';
      case 'battery': return '%';
      default: return '';
    }
  };

  // Real-time Multi-Hazard Threat Matrix algorithm
  const computeLiveRiskAndStatus = (m: any) => {
    let risk = 0;
    let status: AegisStatus = 'SAFE';

    // 1. Gas Risk
    if (m.gas > 50) {
      risk += (m.gas - 50) * 0.8 + 60;
    } else if (m.gas > 15) {
      risk += (m.gas - 15) * 1.5 + 10;
    } else {
      risk += m.gas * 0.6;
    }

    // 2. Temperature Risk
    if (m.temp > 80) {
      risk += (m.temp - 80) * 1.0 + 60;
    } else if (m.temp > 45) {
      risk += (m.temp - 45) * 1.3 + 15;
    }

    // 3. Current Load Risk
    if (m.current > 30) {
      risk += (m.current - 30) * 2.0 + 60;
    } else if (m.current > 10) {
      risk += (m.current - 10) * 2.2 + 15;
    }

    // 4. Voltage Deviation Risk (deviation from 230V AC)
    const vDev = Math.abs(m.voltage - 230);
    if (vDev > 100) {
      risk += vDev * 0.3 + 40;
    } else if (vDev > 30) {
      risk += vDev * 0.5 + 10;
    }

    // 5. Battery discharge risk
    if (m.battery < 20) {
      risk += (20 - m.battery) * 0.5;
    }

    // Clamp Risk to 0-100%
    risk = Math.min(Math.max(Math.round(risk), 0), 100);

    // Dynamic Threshold Triggering
    if (risk >= 70) {
      status = 'CRITICAL';
    } else if (risk >= 30) {
      status = 'WARNING';
    } else if (risk >= 10) {
      status = 'ANALYZING';
    } else {
      status = 'SAFE';
    }

    return { risk, status };
  };

  const handleSliderUpdate = (name: string, value: number) => {
    // If auto simulation is active, stop it gracefully to give user total manual control override
    if (simRunning) {
      stopGasLeakSound();
      stopFanHum();
      setSimRunning(false);
      setSimulationStep(0);
      setWaterLevel(0);
      particles.current = [];
    }

    const updatedMetrics = {
      ...metrics,
      [name]: value
    };

    const { risk, status } = computeLiveRiskAndStatus(updatedMetrics);

    // Append manual telemetry injection event to sequence recorder
    setSimulationLog(prev => {
      const line = `[MANUAL INJECTION] ${name.toUpperCase()} adjusted to ${value}${getUnit(name)}. Computed risk: ${risk}%. Status: ${status}.`;
      return [...prev.slice(-14), line];
    });

    // Dynamic environmental visual rendering feed based on manual slider metrics
    if (name === 'gas') {
      if (value > 10 && particles.current.length < value) {
        for (let i = 0; i < Math.ceil((value - 10) / 4); i++) {
          particles.current.push(createParticle('gas'));
        }
      }
    }
    if (name === 'temp') {
      if (value > 45 && particles.current.length < value) {
        for (let i = 0; i < Math.ceil((value - 45) / 4); i++) {
          particles.current.push(createParticle('fire'));
        }
      }
    }
    if (name === 'current') {
      if (value > 25) {
        setIsSparking(true);
      } else {
        setIsSparking(false);
      }
    }

    // Callback up to App.tsx to synchronize the entire webpage in real-time
    onStateChange(status, risk, updatedMetrics, null);
  };

  // MAIN RUN SIMULATION MATRIX (8 hazards!)
  const triggerSimulation = (type: SimulationType) => {
    if (simRunning) {
      clearSimulationStates();
      setTimeout(() => triggerSimulation(type), 300);
      return;
    }

    setSimRunning(true);
    setSimulationStep(1);
    setSimulationLog([`[INITIATED] Operational Simulation: ${type.toUpperCase()}`]);
    
    // Dynamic starting conditions
    let liveMetrics = { gas: 0, temp: 24, voltage: 230, current: 2.1, battery: 96 };
    onStateChange('SAFE', 0, liveMetrics, type);

    // Audio design begins
    if (type === 'gas' || type === 'chemical') {
      startGasLeakSound();
    }
    if (type === 'fire') {
      playAlarmBeep(300, 0.4);
    }
    if (type === 'electrical') {
      setIsSparking(true);
      playAlarmBeep(1500, 0.1);
    }

    startParticles(type === 'chemical' ? 'chemical' : type === 'smoke' ? 'smoke' : type === 'fire' ? 'fire' : 'gas');

    // Step 1: Hazard Starts (0s - 1.5s)
    setTimeout(() => {
      setSimulationStep(2);
      if (type === 'gas') {
        liveMetrics.gas = 28.5;
        setSimulationLog(prev => [...prev, `[SENSOR] MQ2 terminals record ascending volatile vapor levels (28.5%)`]);
        onStateChange('ANALYZING', 35, liveMetrics, type);
      } else if (type === 'fire') {
        liveMetrics.temp = 48.2;
        setSimulationLog(prev => [...prev, `[SENSOR] Thermal sensor records sharp temperature slope (+48.2°C/min)`]);
        onStateChange('ANALYZING', 45, liveMetrics, type);
      } else if (type === 'smoke') {
        setSimulationLog(prev => [...prev, `[SENSOR] Photodiode optical scatter levels rise inside internal chamber`]);
        onStateChange('ANALYZING', 25, liveMetrics, type);
      } else if (type === 'electrical') {
        liveMetrics.current = 19.8;
        liveMetrics.voltage = 205;
        setSimulationLog(prev => [...prev, `[SENSOR] ACS712 registers overcurrent surge at 19.8A on sub-panel loop`]);
        onStateChange('ANALYZING', 60, liveMetrics, type);
      } else if (type === 'battery') {
        liveMetrics.temp = 54.0;
        setSimulationLog(prev => [...prev, `[SENSOR] Battery internal thermal junction reads over-limit: 54.0°C`]);
        onStateChange('ANALYZING', 40, liveMetrics, type);
      } else if (type === 'chemical') {
        setSimulationLog(prev => [...prev, `[SENSOR] Industrial electro-chemical sensor registers toxic vapor release`]);
        onStateChange('ANALYZING', 38, liveMetrics, type);
      } else if (type === 'water') {
        setWaterLevel(20);
        setSimulationLog(prev => [...prev, `[SENSOR] Water resistivity floor contacts closed. Fluid level: 20mm`]);
        onStateChange('ANALYZING', 30, liveMetrics, type);
      } else if (type === 'voltage') {
        liveMetrics.voltage = 282;
        setSimulationLog(prev => [...prev, `[SENSOR] ZMPT101B AC transformer reads grid surge: 282V AC`]);
        onStateChange('ANALYZING', 50, liveMetrics, type);
      }
      playAlarmBeep(880, 0.15);
    }, 1500);

    // Step 2: Critical Peak & Edge Decision (1.5s - 3.5s)
    setTimeout(() => {
      setSimulationStep(3);
      if (type === 'gas') {
        liveMetrics.gas = 76.2;
        setSimulationLog(prev => [...prev, `[CRITICAL] Gas level critical (76.2%). Decision core triggers autonomous isolation sequence.`]);
        onStateChange('CRITICAL', 94, liveMetrics, type);
        speakGuidance("Warning. Gas leak detected. Shutting down valve supply.");
      } else if (type === 'fire') {
        liveMetrics.temp = 72.8;
        setSimulationLog(prev => [...prev, `[CRITICAL] Flash fire temperature threshold exceeded. Direct hazard isolation active.`]);
        onStateChange('CRITICAL', 98, liveMetrics, type);
        speakGuidance("Critical fire detected. Disconnecting gas lines and main breaker. Please evacuate.");
      } else if (type === 'smoke') {
        setSimulationLog(prev => [...prev, `[CRITICAL] SMOKE DETECTED: Maximizing air exhaust speed.`]);
        onStateChange('WARNING', 70, liveMetrics, type);
        speakGuidance("Warning. Smoke detected. Exhaust hood active.");
      } else if (type === 'electrical') {
        liveMetrics.current = 42.5;
        setSimulationLog(prev => [...prev, `[CRITICAL] Short circuit arc fault at 42.5A. Isolating heavy mains line.`]);
        onStateChange('CRITICAL', 99, liveMetrics, type);
        speakGuidance("Electrical fault detected. Power safely isolated.");
      } else if (type === 'battery') {
        liveMetrics.temp = 78.5;
        liveMetrics.battery = 45;
        setSimulationLog(prev => [...prev, `[CRITICAL] Battery terminal at 78.5°C. Risk of thermal runaway high.`]);
        onStateChange('CRITICAL', 85, liveMetrics, type);
        speakGuidance("Warning. Battery overheating. Triggering passive cooling circuit.");
      } else if (type === 'chemical') {
        setSimulationLog(prev => [...prev, `[CRITICAL] VOC chemical index extreme. Commencing immediate air extraction.`]);
        onStateChange('CRITICAL', 89, liveMetrics, type);
        speakGuidance("Chemical leak detected. Commencing industrial air ventilation.");
      } else if (type === 'water') {
        setWaterLevel(55);
        setSimulationLog(prev => [...prev, `[CRITICAL] Water intrusion rising. Triggering main water shutoff.`]);
        onStateChange('WARNING', 65, liveMetrics, type);
        speakGuidance("Water leakage detected. Actuating master shutoff solenoid.");
      } else if (type === 'voltage') {
        liveMetrics.voltage = 412;
        setSimulationLog(prev => [...prev, `[CRITICAL] Voltage surge at 412V AC. Disconnecting delicate household devices.`]);
        onStateChange('CRITICAL', 91, liveMetrics, type);
        speakGuidance("Grid surge detected. Isolating mains supply. Operating on backup battery power.");
      }
    }, 3500);

    // Step 3: Automated Actions Engaged (3.5s - 6.0s)
    setTimeout(() => {
      setSimulationStep(4);
      setFanSpins(true);
      startFanHum();
      playRelayClick();
      
      if (type === 'gas') {
        setValveClosed(true);
        playMotorSound(1.5);
        setSimulationLog(prev => [...prev, `[ACTION] H-Bridge driver closes 12V Motorized Ball Valve (Rotated 90°)`]);
        setSimulationLog(prev => [...prev, `[ACTION] Exhaust hood relay closed. Ventilation active.`]);
      } else if (type === 'fire') {
        setValveClosed(true);
        playMotorSound(1.2);
        setSimulationLog(prev => [...prev, `[ACTION] Discharged physical gas line actuators.`]);
        setSimulationLog(prev => [...prev, `[ACTION] Isolated main double-pole residential circuit breaker.`]);
      } else if (type === 'smoke') {
        setSimulationLog(prev => [...prev, `[ACTION] Fan speed maximized to extract air particles.`]);
      } else if (type === 'electrical') {
        setIsSparking(false);
        setSimulationLog(prev => [...prev, `[ACTION] Trip-shunt relay activated. Spared household appliances from damage.`]);
      } else if (type === 'battery') {
        setSimulationLog(prev => [...prev, `[ACTION] Disconnected battery charging input logic line.`]);
        setSimulationLog(prev => [...prev, `[ACTION] Directing power through auxiliary cooling fans.`]);
      } else if (type === 'chemical') {
        setSimulationLog(prev => [...prev, `[ACTION] Shunted process solvent pump feeding line.`]);
      } else if (type === 'water') {
        setSimulationLog(prev => [...prev, `[ACTION] Solenoid closed. Stopped water inlet flow.`]);
      } else if (type === 'voltage') {
        liveMetrics.battery = 95; // uses backup battery
        setSimulationLog(prev => [...prev, `[ACTION] Shunted grid contactor. Device running cleanly on 11.1V battery pack.`]);
      }

      // Generate phone notification
      playNotificationChime();
      onNotificationAdd({
        id: Math.random().toString(),
        title: `⚠ ${type.toUpperCase()} DISASTER SHIELDED`,
        subtitle: `Location: Kitchen Section. Automated protective response performed autonomously offline.`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'danger',
        status: '✓ HAZARD DEFUSED'
      });
    }, 6000);

    // Step 4: Recovery & Complete Protected State (6.0s - 8.5s)
    setTimeout(() => {
      setSimulationStep(5);
      stopGasLeakSound();
      
      // Clean up metrics to show recovery
      liveMetrics.gas = 4.2;
      liveMetrics.temp = 25.4;
      liveMetrics.voltage = 230;
      liveMetrics.current = 1.4;
      
      setSimulationLog(prev => [...prev, `[RECOVERY] Sensor arrays record safe operating levels. Hazard completely cleared.`]);
      setSimulationLog(prev => [...prev, `[SECURED] MISSION COMPLETE: Facility protected successfully.`]);
      
      onStateChange('SAFE', 0, liveMetrics, null);
      playSuccessChime();
      speakGuidance("System safe. Facility secured successfully.");
    }, 8500);
  };

  return (
    <div id="simulation-quadrant-wrapper" className="p-6 rounded-[32px] bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl space-y-6">
      
      {/* Selector environment headers */}
      <div className="flex flex-wrap justify-between items-center border-b border-white/10 pb-4 gap-4">
        <div>
          <h3 className="text-xl font-display font-bold tracking-tight text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-indigo-300" />
            <span>Multi-Hazard Interactive Lab</span>
          </h3>
          <p className="text-xs text-slate-300 font-sans mt-0.5">Select a complex facility environment to operate AEGIS under load.</p>
        </div>

        {/* Environments Grid Buttons */}
        <div className="flex flex-wrap gap-2">
          {ENVIRONMENTS.map((env) => {
            const isSel = selectedEnv === env.id;
            return (
              <button
                key={env.id}
                onClick={() => { playRelayClick(); setSelectedEnv(env.id); clearSimulationStates(); }}
                className={`py-1.5 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all active:scale-95 ${
                  isSel 
                    ? 'bg-white/20 text-white border-white/35 shadow-md backdrop-blur-md font-bold' 
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:border-white/25 hover:text-white'
                }`}
              >
                {env.id === 'home' && <Home className="w-3.5 h-3.5" />}
                {env.id === 'kitchen' && <CookingPot className="w-3.5 h-3.5" />}
                {env.id === 'factory' && <Factory className="w-3.5 h-3.5" />}
                {env.id === 'warehouse' && <Warehouse className="w-3.5 h-3.5" />}
                {env.id === 'ev_garage' && <Car className="w-3.5 h-3.5" />}
                <span>{env.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Description details block */}
      <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-xs font-sans space-y-2">
        <div className="flex justify-between items-center text-slate-400 font-mono text-[9px]">
          <span>FACILITY DESCRIPTION & HARDWARE AUDIT</span>
          <span className="text-indigo-300 font-bold">AEGIS RESPONSE: {envData.responseTime}</span>
        </div>
        <p className="text-slate-300 leading-relaxed font-sans">{envData.description}</p>
        <div className="flex flex-wrap gap-4 pt-1 text-[11px] font-mono text-slate-400">
          <div>
            <span className="text-slate-500 font-semibold uppercase block text-[8px]">MOUNT LOCATION</span>
            <span>{envData.aegisPosition}</span>
          </div>
          <div>
            <span className="text-slate-500 font-semibold uppercase block text-[8px]">LOCAL TERMINAL SPECS</span>
            <span className="flex gap-2 mt-1">
              {envData.specs.map((s, idx) => (
                <span key={idx} className="bg-white/10 px-1.5 py-0.5 rounded text-indigo-300 border border-white/15">{s}</span>
              ))}
            </span>
          </div>
        </div>
      </div>

      {/* Interactive Floating Control Panel */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Selection panel buttons */}
        <div className="md:col-span-4 space-y-4">
          <div className="p-3 bg-white/5 rounded-xl border border-white/10 font-mono text-[9px] text-slate-400 uppercase tracking-wider backdrop-blur-md">
            CHOOSE EMERGENCY TO SIMULATE
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { id: 'gas', label: 'Gas Leak', desc: 'MQ2 Sensor', activeColor: 'hover:border-emerald-500/80 hover:text-emerald-400' },
              { id: 'fire', label: 'Flash Fire', desc: 'IR Thermal Probe', activeColor: 'hover:border-red-500/80 hover:text-red-400' },
              { id: 'smoke', label: 'Smoke Vent', desc: 'Photoelectric Cell', activeColor: 'hover:border-sky-500/80 hover:text-sky-400' },
              { id: 'electrical', label: 'Short Circuit', desc: 'ACS712 Current', activeColor: 'hover:border-amber-500/80 hover:text-amber-400' },
              { id: 'battery', label: 'Battery Heat', desc: 'TMP117 Probe', activeColor: 'hover:border-orange-500/80 hover:text-orange-400' },
              { id: 'chemical', label: 'Chem Leak', desc: 'Solvent Gas Monitor', activeColor: 'hover:border-purple-500/80 hover:text-purple-400' },
              { id: 'water', label: 'Water Leak', desc: 'Resistivity Probe', activeColor: 'hover:border-blue-500/80 hover:text-blue-400' },
              { id: 'voltage', label: 'Grid Surge', desc: 'ZMPT101B Sensor', activeColor: 'hover:border-indigo-500/80 hover:text-indigo-400' },
            ].map((sim) => {
              const isSelected = activeSimulation === sim.id;
              const disabled = !envData.hazards.includes(sim.id as any);
              
              return (
                <button
                  key={sim.id}
                  disabled={disabled}
                  onClick={() => triggerSimulation(sim.id as any)}
                  className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all active:scale-95 h-16 backdrop-blur-sm ${
                    disabled 
                      ? 'opacity-25 cursor-not-allowed border-white/5 bg-white/5 text-slate-600' 
                      : isSelected 
                        ? 'bg-red-950/40 border-red-500 text-red-400 shadow-md shadow-red-900/25' 
                        : `bg-white/5 border-white/10 text-slate-200 hover:bg-white/10 hover:border-white/20 ${sim.activeColor}`
                  }`}
                >
                  <span className="text-[10px] font-mono text-slate-400 block uppercase tracking-tighter">
                    {sim.desc}
                  </span>
                  <span className="text-xs font-display font-bold leading-tight">
                    {sim.label}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            onClick={clearSimulationStates}
            disabled={!simRunning}
            className={`w-full py-2 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-1.5 transition-all ${
              simRunning 
                ? 'bg-white/10 hover:bg-white/15 text-white cursor-pointer border border-white/20' 
                : 'bg-white/5 text-slate-600 cursor-not-allowed border border-white/5'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESET LABORATORY</span>
          </button>
        </div>

        {/* Dynamic Simulation Output and Render stage */}
        <div className="md:col-span-8 flex flex-col justify-between gap-4">
          
          {/* HTML5 Particle Canvas Display */}
          <div className="relative rounded-2xl overflow-hidden border border-white/10 flex-1 min-h-[220px]">
            <canvas ref={canvasRef} className="w-full h-full block" />
            
            {/* Overlay warning state banner */}
            {simRunning && (
              <div className="absolute top-3 right-3 py-1 px-2.5 rounded-lg bg-red-950/80 border border-red-500/50 backdrop-blur-sm text-[9px] font-mono text-red-400 flex items-center gap-1.5 animate-pulse">
                <AlertTriangle className="w-3 h-3 text-red-400" />
                <span>FAULT EVENT RUNNING</span>
              </div>
            )}
          </div>

          {/* Chronological real-time decision logs */}
          <div className="p-3 bg-black/40 rounded-xl border border-white/10 font-mono text-[9.5px] text-slate-300 h-28 overflow-y-auto space-y-1 shadow-inner backdrop-blur-md">
            <div className="text-slate-400 border-b border-white/5 pb-1 mb-1 font-bold text-[8.5px] uppercase">
              LOCAL EDGE PROCESSOR SEQUENCE RECORDER (100% OFFLINE)
            </div>
            {simulationLog.length === 0 ? (
              <div className="text-slate-500 italic">Laboratory idle. Click an emergency scenario to initiate physical automated protection sequencing.</div>
            ) : (
              simulationLog.map((log, idx) => (
                <div key={idx} className="flex gap-2">
                  <span className="text-indigo-400 font-bold">&gt;</span>
                  <span>{log}</span>
                </div>
              ))
            )}
          </div>

        </div>
      </div>

      {/* LIVE TELEMETRY SLIDERS (LIVE DEMO MODE) */}
      <div className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-4 shadow-xl relative overflow-hidden backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/15 pb-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-400"></span>
            </span>
            <h4 className="text-xs font-display font-black text-white tracking-wide uppercase">
              Live Hardware Telemetry Injection Deck
            </h4>
          </div>
          <p className="text-[9px] font-mono text-slate-400">
            *MANUAL OVERRIDE DEV MODE: ADJUST SLIDERS TO FORCE HAZARDS IN REAL-TIME
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {/* SLIDER 1: GAS */}
          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 space-y-3">
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className="text-slate-400 uppercase font-bold">Gas Level</span>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                metrics.gas > 50 ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' :
                metrics.gas > 15 ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}>
                {metrics.gas.toFixed(1)}%
              </span>
            </div>
            <input 
              type="range"
              min="0"
              max="100"
              step="0.5"
              value={metrics.gas}
              onChange={(e) => handleSliderUpdate('gas', parseFloat(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-400 focus:outline-none"
            />
            <div className="flex justify-between text-[7.5px] font-mono text-slate-500">
              <span>0% (SAFE)</span>
              <span>50% (TRIP)</span>
              <span>100%</span>
            </div>
          </div>

          {/* SLIDER 2: TEMPERATURE */}
          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 space-y-3">
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className="text-slate-400 uppercase font-bold">Ambient Temp</span>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                metrics.temp > 80 ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' :
                metrics.temp > 45 ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}>
                {metrics.temp.toFixed(0)}°C
              </span>
            </div>
            <input 
              type="range"
              min="15"
              max="120"
              step="1"
              value={metrics.temp}
              onChange={(e) => handleSliderUpdate('temp', parseFloat(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-400 focus:outline-none"
            />
            <div className="flex justify-between text-[7.5px] font-mono text-slate-500">
              <span>15°C</span>
              <span>45°C (WARN)</span>
              <span>120°C</span>
            </div>
          </div>

          {/* SLIDER 3: VOLTAGE */}
          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 space-y-3">
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className="text-slate-400 uppercase font-bold">AC Voltage</span>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                Math.abs(metrics.voltage - 230) > 100 ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' :
                Math.abs(metrics.voltage - 230) > 30 ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}>
                {metrics.voltage.toFixed(0)}V AC
              </span>
            </div>
            <input 
              type="range"
              min="100"
              max="500"
              step="5"
              value={metrics.voltage}
              onChange={(e) => handleSliderUpdate('voltage', parseFloat(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-400 focus:outline-none"
            />
            <div className="flex justify-between text-[7.5px] font-mono text-slate-500">
              <span>100V</span>
              <span>230V (NOM)</span>
              <span>500V</span>
            </div>
          </div>

          {/* SLIDER 4: CURRENT */}
          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 space-y-3">
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className="text-slate-400 uppercase font-bold">Load Current</span>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                metrics.current > 30 ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' :
                metrics.current > 10 ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}>
                {metrics.current.toFixed(1)}A
              </span>
            </div>
            <input 
              type="range"
              min="0"
              max="50"
              step="0.2"
              value={metrics.current}
              onChange={(e) => handleSliderUpdate('current', parseFloat(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-400 focus:outline-none"
            />
            <div className="flex justify-between text-[7.5px] font-mono text-slate-500">
              <span>0A</span>
              <span>30A (MAX)</span>
              <span>50A</span>
            </div>
          </div>

          {/* SLIDER 5: BATTERY LEVEL */}
          <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 space-y-3">
            <div className="flex justify-between items-center text-[10px] font-mono">
              <span className="text-slate-400 uppercase font-bold">BMS Charge</span>
              <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold ${
                metrics.battery < 20 ? 'bg-red-950 text-red-400 border border-red-800 animate-pulse' :
                metrics.battery < 50 ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                'bg-emerald-950 text-emerald-400 border border-emerald-800'
              }`}>
                {metrics.battery.toFixed(0)}%
              </span>
            </div>
            <input 
              type="range"
              min="0"
              max="100"
              step="1"
              value={metrics.battery}
              onChange={(e) => handleSliderUpdate('battery', parseFloat(e.target.value))}
              className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-400 focus:outline-none"
            />
            <div className="flex justify-between text-[7.5px] font-mono text-slate-500">
              <span>0% (LOW)</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>
        </div>
      </div>

      {/* WITH VS WITHOUT AEGIS ROADBLOCK PANEL */}
      <div className="border-t border-white/10 pt-6">
        <h4 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-4">HAZARD ARCHITECTURE COMPARISON</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* TRADITIONAL SYSTEM */}
          <div className="p-4 rounded-2xl bg-rose-500/5 border border-rose-500/10 space-y-3 relative overflow-hidden backdrop-blur-md shadow-md">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-xs font-display font-extrabold uppercase tracking-wider">Traditional Connected IoT Devices</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Relies on cloud servers and Wi-Fi networks. In a disaster, power grids trip, Wi-Fi routers disconnect, and cloud requests lag.
            </p>
            <div className="space-y-1.5 pt-1">
              {[
                { label: '1. Hazard Occurrence', val: 'Gas Pipe Rupture / Leakage starts' },
                { label: '2. Detection Delay', val: 'Lacks physical connection; local buzzer triggers but fails to communicate' },
                { label: '3. Internet Outage', val: 'Power grid fails, home Wi-Fi shuts off. Cloud notifications block.' },
                { label: '4. Autonomous Protection', val: 'NONE. No physical shutoff. Wait for human manual valve closure.' },
                { label: '5. Outcome', val: 'Lethal hazard build-up. Possible structural fire or explosion.' }
              ].map((step, idx) => (
                <div key={idx} className="flex text-[10px] font-mono pb-1 border-b border-white/5 last:border-0 last:pb-0">
                  <span className="text-rose-400/80 w-36 shrink-0">{step.label}:</span>
                  <span className="text-slate-400 truncate">{step.val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* AEGIS PLATFORM */}
          <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 space-y-3 relative overflow-hidden backdrop-blur-md shadow-md">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-2 text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-xs font-display font-extrabold uppercase tracking-wider">The AEGIS Edge Platform</span>
            </div>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Operates 100% autonomously offline using an internal dual-core brain, lithium backup cells, and direct mechanical actuator links.
            </p>
            <div className="space-y-1.5 pt-1">
              {[
                { label: '1. Hazard Occurrence', val: 'Gas Pipe Rupture / Leakage starts' },
                { label: '2. Edge Detection', val: 'Balanced MQ2 terminal checks level locally in <1 millisecond' },
                { label: '3. Zero Internet Lag', val: 'FreeRTOS processes decision locally. Power loss has 0% effect.' },
                { label: '4. Autonomous Protection', val: 'H-Bridge motor valve shuts 100% physically. Fans run on battery.' },
                { label: '5. Outcome', val: 'Vapors cleared. Gas isolated. Mission complete, safety preserved!' }
              ].map((step, idx) => (
                <div key={idx} className="flex text-[10px] font-mono pb-1 border-b border-white/5 last:border-0 last:pb-0">
                  <span className="text-emerald-400/80 w-36 shrink-0">{step.label}:</span>
                  <span className="text-slate-200 truncate">{step.val}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
