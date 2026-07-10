// Procedural sound design engine using Web Audio API

let audioCtx: AudioContext | null = null;
let isMuted = false;

function getAudioContext() {
  if (isMuted) return null;
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const setMuted = (muted: boolean) => {
  isMuted = muted;
  if (muted && audioCtx) {
    audioCtx.close();
    audioCtx = null;
  }
};

export const getMuted = () => isMuted;

// 1. Double Heartbeat Sound
export const playHeartbeat = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const playBeat = (timeOffset: number, pitch: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime + timeOffset);
    osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + timeOffset + 0.3);
    
    gain.gain.setValueAtTime(0.8, ctx.currentTime + timeOffset);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + timeOffset + 0.3);
    
    osc.start(ctx.currentTime + timeOffset);
    osc.stop(ctx.currentTime + timeOffset + 0.35);
  };

  playBeat(0, 55);
  playBeat(0.15, 50);
};

// 2. Gas Leak Hiss (White noise with bandpass filtering)
let gasSource: any = null;
let gasGainNode: GainNode | null = null;

export const startGasLeakSound = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  stopGasLeakSound();

  const bufferSize = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const whiteNoise = ctx.createBufferSource();
  whiteNoise.buffer = buffer;
  whiteNoise.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(8000, ctx.currentTime);
  filter.Q.setValueAtTime(3.0, ctx.currentTime);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + 1.0);

  whiteNoise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  whiteNoise.start();
  
  gasSource = whiteNoise;
  gasGainNode = gain;
};

export const stopGasLeakSound = () => {
  if (gasGainNode && audioCtx) {
    try {
      gasGainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
      const currentSource = gasSource;
      setTimeout(() => {
        try {
          currentSource?.stop();
        } catch (e) {}
      }, 350);
    } catch (e) {}
  }
  gasSource = null;
  gasGainNode = null;
};

// 3. Relay Click (Short transient click)
export const playRelayClick = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1000, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.02);

  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.02);

  osc.start();
  osc.stop(ctx.currentTime + 0.03);
};

// 4. Motor Valve Rotation (low-frequency motor buzz)
export const playMotorSound = (durationSec = 1.0) => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();

  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(60, ctx.currentTime);
  
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(62, ctx.currentTime); // Beat frequency

  gain.gain.setValueAtTime(0.0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.1);
  gain.gain.setValueAtTime(0.15, ctx.currentTime + durationSec - 0.1);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

  osc1.connect(gain);
  osc2.connect(gain);
  gain.connect(ctx.destination);

  osc1.start();
  osc2.start();
  osc1.stop(ctx.currentTime + durationSec);
  osc2.stop(ctx.currentTime + durationSec);
};

// 5. Fan Hum (Low drone with light white noise overlay)
let fanOsc: OscillatorNode | null = null;
let fanGain: GainNode | null = null;

export const startFanHum = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  stopFanHum();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(90, ctx.currentTime);

  // Soft low pass filter to make it sound like air
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(300, ctx.currentTime);

  gain.gain.setValueAtTime(0.0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + 0.5);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  fanOsc = osc;
  fanGain = gain;
};

export const stopFanHum = () => {
  if (fanGain && audioCtx) {
    try {
      fanGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
      const currentOsc = fanOsc;
      setTimeout(() => {
        try {
          currentOsc?.stop();
        } catch (e) {}
      }, 550);
    } catch (e) {}
  }
  fanOsc = null;
  fanGain = null;
};

// 6. Alarm Beep (Continuous or single beep)
export const playAlarmBeep = (freq = 880, duration = 0.25) => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'square';
  osc.frequency.setValueAtTime(freq, ctx.currentTime);

  gain.gain.setValueAtTime(0.2, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start();
  osc.stop(ctx.currentTime + duration + 0.05);
};

// 7. Notification Chime
export const playNotificationChime = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const playNote = (pitch: number, delay: number, dur: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime + delay);

    gain.gain.setValueAtTime(0.0, ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + delay + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + dur + 0.05);
  };

  playNote(1046.50, 0, 0.15); // C6
  playNote(1318.51, 0.08, 0.25); // E6
};

// 8. Mission Complete / Recovery Confirmation Chime
export const playSuccessChime = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const playNote = (pitch: number, delay: number, dur: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime + delay);

    gain.gain.setValueAtTime(0.0, ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(0.12, ctx.currentTime + delay + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + dur + 0.05);
  };

  // Major Triad Arpeggio (C Major)
  playNote(523.25, 0, 0.4); // C5
  playNote(659.25, 0.1, 0.4); // E5
  playNote(783.99, 0.2, 0.4); // G5
  playNote(1046.50, 0.3, 0.6); // C6
};

// 9. System Ready Chord
export const playSystemReadyChord = () => {
  const ctx = getAudioContext();
  if (!ctx) return;

  const playNote = (pitch: number, delay: number, dur: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, ctx.currentTime + delay);

    gain.gain.setValueAtTime(0.0, ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + delay + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + dur + 0.05);
  };

  playNote(220.00, 0, 1.2); // A3
  playNote(329.63, 0.1, 1.2); // E4
  playNote(440.00, 0.2, 1.2); // A4
  playNote(554.37, 0.3, 1.2); // C#5
};

// 10. Voice Speech Synthesis Guidance with robotic fallback
export const speakGuidance = (text: string) => {
  if (isMuted) return;

  // Check if speech synthesis is available
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel(); // Cancel active speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 0.95; // Slightly robotic/authoritative lower pitch
      
      // Try to find a nice English voice
      const voices = window.speechSynthesis.getVoices();
      const englishVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Google')) || 
                           voices.find(v => v.lang.startsWith('en'));
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      
      window.speechSynthesis.speak(utterance);
      return;
    } catch (e) {
      console.log('SpeechSynthesis blocked or failed, playing synthesized hum...');
    }
  }

  // Fallback procedural robotic audio hum melody (sounds like warning voice telemetry)
  const ctx = getAudioContext();
  if (!ctx) return;

  const syllables = text.split(/\s+/).length;
  for (let i = 0; i < syllables; i++) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    // Modulate pitch a tiny bit per "syllable"
    const pitch = 180 + Math.sin(i * 1.5) * 20;
    osc.frequency.setValueAtTime(pitch, ctx.currentTime + i * 0.16);
    
    gain.gain.setValueAtTime(0.0, ctx.currentTime + i * 0.16);
    gain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + i * 0.16 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime + i * 0.16);
    osc.stop(ctx.currentTime + i * 0.16 + 0.15);
  }
};
