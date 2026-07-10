export type AegisStatus = 'SAFE' | 'ANALYZING' | 'WARNING' | 'CRITICAL' | 'SYSTEM READY';

export type SimulationType = 
  | 'gas' 
  | 'fire' 
  | 'smoke' 
  | 'electrical' 
  | 'battery' 
  | 'chemical' 
  | 'water' 
  | 'voltage';

export type EnvironmentId = 'home' | 'kitchen' | 'factory' | 'warehouse' | 'ev_garage';

export interface SimulatedEnvironment {
  id: EnvironmentId;
  name: string;
  description: string;
  hazards: SimulationType[];
  aegisPosition: string;
  responseTime: string;
  specs: string[];
}

export interface HardwareComponent {
  id: string;
  name: string;
  purpose: string;
  howItWorks: string;
  whyItExists: string;
  input: string;
  output: string;
  specs: string[];
  contribution: string;
  // Position offsets for rendering the exploded view
  offsetX: number;
  offsetY: number;
  zOrder: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  type: 'danger' | 'warning' | 'success' | 'info';
  status: string;
}

export interface MetricLog {
  timestamp: string;
  gas: number;
  temp: number;
  voltage: number;
  current: number;
  battery: number;
  risk: number;
}
