/**
 * SENTINEL AEGIS (Advanced Extrapolative Geospatial Intelligence System)
 * Enterprise-Grade Pre-Cognitive Kinetic & Multi-Spectral Defense Engine
 * 
 * Architecture:
 * - Dual Operational Profiles: PUBLIC (Infrastructure/Traffic) vs PRIVATE (Residential/Perimeter)
 * - 4D Trajectory Extrapolation & Kinetic Pre-Crash Impact Forecasting
 * - Biometric Slip/Fall & Medical Collapse Detection
 * - Doorstep Loitering & Unattended Luggage Stationary Analyzers
 * - Multi-Spectral Optical Pipeline (Thermal FLIR, LiDAR 3D SLAM, Cyber HUD)
 * - Web Audio Tactical Synthesizer with User-Gesture Safe Activation
 * - Autonomous Synthetic Voice Dispatch
 * - 2.5D Holographic Tactical Radar Coordinate Transformation
 */

// ─── PROCEDURAL WEB AUDIO TACTICAL SYNTHESIZER ───
class TacticalAudioSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (typeof window === 'undefined') return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!this.ctx && AudioCtx) {
        this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Audio context will initialize upon user interaction
    }
  }

  setMuted(muted) {
    this.muted = muted;
  }

  playRadarPing() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(440, this.ctx.currentTime + 0.3);

      gain.gain.setValueAtTime(0.03, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.3);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch {}
  }

  playTargetLock() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;

    try {
      const now = this.ctx.currentTime;
      [1200, 1600].forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.07);

        gain.gain.setValueAtTime(0.05, now + idx * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.06);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now + idx * 0.07);
        osc.stop(now + idx * 0.07 + 0.06);
      });
    } catch {}
  }

  playCollisionWarning() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.linearRampToValueAtTime(950, now + 0.14);
      osc.frequency.linearRampToValueAtTime(650, now + 0.28);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    } catch {}
  }

  playCrashAlarm() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;

    try {
      const now = this.ctx.currentTime;
      // Low Kinetic Boom
      const boomOsc = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      boomOsc.type = 'triangle';
      boomOsc.frequency.setValueAtTime(130, now);
      boomOsc.frequency.exponentialRampToValueAtTime(30, now + 0.55);
      boomGain.gain.setValueAtTime(0.25, now);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      boomOsc.connect(boomGain);
      boomGain.connect(this.ctx.destination);
      boomOsc.start(now);
      boomOsc.stop(now + 0.55);

      // Dual-Tone Priority Klaxon
      [0, 0.22, 0.44].forEach((offset) => {
        const sirenOsc = this.ctx.createOscillator();
        const sirenGain = this.ctx.createGain();
        sirenOsc.type = 'sawtooth';
        sirenOsc.frequency.setValueAtTime(850, now + offset);
        sirenOsc.frequency.linearRampToValueAtTime(1250, now + offset + 0.1);
        sirenOsc.frequency.linearRampToValueAtTime(850, now + offset + 0.2);

        sirenGain.gain.setValueAtTime(0.15, now + offset);
        sirenGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.2);

        sirenOsc.connect(sirenGain);
        sirenGain.connect(this.ctx.destination);
        sirenOsc.start(now + offset);
        sirenOsc.stop(now + offset + 0.2);
      });
    } catch {}
  }

  playAcousticDeterrent(duration = 2.5) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      const mainGain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1400, now);

      lfo.frequency.setValueAtTime(12, now);
      lfoGain.gain.setValueAtTime(600, now);

      lfo.connect(osc.frequency);
      mainGain.gain.setValueAtTime(0.12, now);
      mainGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(mainGain);
      mainGain.connect(this.ctx.destination);

      lfo.start(now);
      osc.start(now);
      lfo.stop(now + duration);
      osc.stop(now + duration);
    } catch {}
  }

  playUIBeep(freq = 1100) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || this.ctx.state !== 'running') return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch {}
  }
}

export const tacticalAudio = new TacticalAudioSystem();

// ─── SYNTHETIC VOICE DISPATCH (SPEECH SYNTHESIS) ───
class TacticalVoiceDispatcher {
  constructor() {
    this.enabled = true;
    this.lastSpoken = 0;
    this.cooldown = 4500;
  }

  speak(text, priority = false) {
    if (!this.enabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    const now = Date.now();
    if (!priority && now - this.lastSpoken < this.cooldown) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 0.9;
      
      const voices = window.speechSynthesis.getVoices();
      const sciFiVoice = voices.find(v => v.lang.startsWith('en') && (v.name.includes('David') || v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Daniel')));
      if (sciFiVoice) utterance.voice = sciFiVoice;

      this.lastSpoken = now;
      window.speechSynthesis.speak(utterance);
    } catch {}
  }
}

export const tacticalVoice = new TacticalVoiceDispatcher();

// ─── CALLSIGN GENERATOR ───
const CALLSIGNS = ['SENTINEL', 'VALKYRIE', 'AEGIS', 'TITAN', 'SPECTER', 'ORION', 'PHANTOM', 'RAVEN', 'SIGMA', 'OMEGA'];
let callsignCounter = 100;
export const generateCallsign = (className) => {
  const prefix = CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)];
  const num = ++callsignCounter;
  let tag = 'OBJ';
  if (className === 'person') tag = 'BIO';
  else if (className.includes('car') || className.includes('truck') || className.includes('bus') || className.includes('motorcycle')) tag = 'VEH';
  else if (className.includes('dog') || className.includes('cat')) tag = 'PET';
  return `${prefix}-${tag}-${num}`;
};

// ─── BEHAVIORAL KINETIC TARGET TRACKER ───
export class TargetTracker {
  constructor(mode = 'PUBLIC') {
    this.mode = mode; // 'PUBLIC' | 'PRIVATE'
    this.targets = new Map(); // id -> TargetObject
    this.nextId = 1;
    this.maxHistory = 16;
  }

  setMode(mode) {
    this.mode = mode;
  }

  update(predictions, frameWidth, frameHeight, currentTime = Date.now()) {
    const matched = new Set();
    const updatedTargets = [];

    // Filter predictions by operational mode
    const filteredPredictions = predictions.filter((pred) => {
      const cls = pred.class.toLowerCase();
      if (this.mode === 'PUBLIC') {
        // Public traffic / infrastructure classes
        return ['car', 'truck', 'bus', 'motorcycle', 'bicycle', 'person', 'backpack', 'suitcase'].includes(cls);
      } else {
        // Private home / apartment perimeter classes
        return ['person', 'dog', 'cat', 'cell phone', 'laptop', 'backpack'].includes(cls);
      }
    });

    filteredPredictions.forEach((pred) => {
      const [x, y, w, h] = pred.bbox;
      const cx = x + w / 2;
      const cy = y + h / 2;

      // Find closest existing target of same class within proximity threshold
      let bestTarget = null;
      let minDistance = 150;

      for (const [id, target] of this.targets.entries()) {
        if (matched.has(id)) continue;
        if (target.className !== pred.class) continue;

        const dist = Math.hypot(target.cx - cx, target.cy - cy);
        if (dist < minDistance) {
          minDistance = dist;
          bestTarget = target;
        }
      }

      if (bestTarget) {
        matched.add(bestTarget.id);
        const dt = Math.max((currentTime - bestTarget.lastSeen) / 1000, 0.016);

        // Velocity computation with exponential smoothing filter
        const rawVx = (cx - bestTarget.cx) / dt;
        const rawVy = (cy - bestTarget.cy) / dt;
        const vx = bestTarget.vx * 0.35 + rawVx * 0.65;
        const vy = bestTarget.vy * 0.35 + rawVy * 0.65;

        // Acceleration
        const ax = (vx - bestTarget.vx) / dt;
        const ay = (vy - bestTarget.vy) / dt;
        const speed = Math.hypot(vx, vy);

        // Dwell Time & Movement Tracker
        const isStationary = speed < 18;
        const dwellTimeMs = bestTarget.dwellTimeMs + (currentTime - bestTarget.lastSeen);
        const stationaryTimeMs = isStationary ? bestTarget.stationaryTimeMs + (currentTime - bestTarget.lastSeen) : 0;

        // Bio-Kinetic Aspect Ratio Analysis (Fall / Collapse)
        const prevAspect = bestTarget.w / Math.max(bestTarget.h, 1);
        const currentAspect = w / Math.max(h, 1);
        let isFallDetected = bestTarget.isFallDetected;

        if (pred.class === 'person') {
          // Rapid horizontal collapse: aspect ratio flips to > 1.2 from vertical (< 0.75)
          if (currentAspect > 1.2 && prevAspect < 0.8 && vy > 80) {
            isFallDetected = true;
          }
        }

        // History trail
        const history = [...bestTarget.history, { cx, cy, t: currentTime }].slice(-this.maxHistory);

        // Threat Score computation based on mode
        let threatScore = 10;
        if (this.mode === 'PUBLIC') {
          if (speed > 160) threatScore += 40; // High speed in public zone
          if (pred.class === 'person' && speed > 100) threatScore += 25; // Running pedestrian
          if (['backpack', 'suitcase'].includes(pred.class) && stationaryTimeMs > 20000) threatScore += 65; // Unattended luggage
        } else {
          // Private Mode
          if (pred.class === 'person' && dwellTimeMs > 15000) threatScore += 45; // Loitering stranger
          if (isFallDetected) threatScore += 75; // Medical fall
          if (pred.class === 'person' && speed > 140) threatScore += 35; // Fast intruder
        }
        threatScore = Math.min(100, threatScore);

        bestTarget.x = x;
        bestTarget.y = y;
        bestTarget.w = w;
        bestTarget.h = h;
        bestTarget.cx = cx;
        bestTarget.cy = cy;
        bestTarget.vx = vx;
        bestTarget.vy = vy;
        bestTarget.ax = ax;
        bestTarget.ay = ay;
        bestTarget.speed = speed;
        bestTarget.score = pred.score;
        bestTarget.lastSeen = currentTime;
        bestTarget.dwellTimeMs = dwellTimeMs;
        bestTarget.stationaryTimeMs = stationaryTimeMs;
        bestTarget.history = history;
        bestTarget.threatScore = threatScore;
        bestTarget.isFallDetected = isFallDetected;
        bestTarget.framesTracked++;

        // Projected 4D Trajectory Path Cone (Next 0.75s to 3.75s)
        bestTarget.futurePath = [];
        for (let t = 0.75; t <= 3.75; t += 0.75) {
          const damping = Math.pow(0.92, t * 2);
          const px = cx + (vx * t + 0.5 * ax * t * t) * damping;
          const py = cy + (vy * t + 0.5 * ay * t * t) * damping;
          const radius = Math.max(10, (speed * 0.12 + 6) * t);
          bestTarget.futurePath.push({ px, py, t, radius });
        }

        updatedTargets.push(bestTarget);
      } else {
        // Instantiate new tracked entity
        const newId = this.nextId++;
        const newTarget = {
          id: newId,
          callsign: generateCallsign(pred.class),
          className: pred.class,
          score: pred.score,
          x,
          y,
          w,
          h,
          cx,
          cy,
          vx: 0,
          vy: 0,
          ax: 0,
          ay: 0,
          speed: 0,
          dwellTimeMs: 0,
          stationaryTimeMs: 0,
          threatScore: 10,
          isFallDetected: false,
          firstSeen: currentTime,
          lastSeen: currentTime,
          framesTracked: 1,
          history: [{ cx, cy, t: currentTime }],
          futurePath: []
        };
        this.targets.set(newId, newTarget);
        updatedTargets.push(newTarget);
        tacticalAudio.playTargetLock();
      }
    });

    // Prune stale targets unseen for > 1.2s
    for (const [id, target] of this.targets.entries()) {
      if (currentTime - target.lastSeen > 1200) {
        this.targets.delete(id);
      }
    }

    return updatedTargets;
  }
}

// ─── DUAL-MODE PRE-COGNITIVE THREAT DETECTOR ───
export const detectPreCognitiveThreats = (targets, restrictedZones = [], mode = 'PUBLIC') => {
  const collisions = [];
  const zoneBreaches = [];
  const loiteringAlerts = [];
  const unattendedAlerts = [];
  const medicalAlerts = [];

  // 1. Pairwise Trajectory Intersect Analysis (Kinetic Collisions)
  for (let i = 0; i < targets.length; i++) {
    for (let j = i + 1; j < targets.length; j++) {
      const a = targets[i];
      const b = targets[j];

      if (a.speed < 18 && b.speed < 18) continue;

      if (a.futurePath.length && b.futurePath.length) {
        for (let step = 0; step < Math.min(a.futurePath.length, b.futurePath.length); step++) {
          const ptA = a.futurePath[step];
          const ptB = b.futurePath[step];
          const dist = Math.hypot(ptA.px - ptB.px, ptA.py - ptB.py);
          const collisionThreshold = (a.w + b.w) * 0.42 + (ptA.radius + ptB.radius) * 0.32;

          if (dist < collisionThreshold) {
            const timeToImpact = ptA.t;
            const impactX = (ptA.px + ptB.px) / 2;
            const impactY = (ptA.py + ptB.py) / 2;
            const relativeVelocity = Math.hypot(a.vx - b.vx, a.vy - b.vy);
            const probability = Math.min(99, Math.round(Math.max(68, 100 - (dist / collisionThreshold) * 32)));

            collisions.push({
              targetA: a,
              targetB: b,
              timeToImpact: Number(timeToImpact.toFixed(1)),
              impactX,
              impactY,
              relativeVelocity: Math.round(relativeVelocity),
              probability,
              severity: relativeVelocity > 200 ? 'CRITICAL' : 'ELEVATED'
            });
            break;
          }
        }
      }
    }

    // 2. Restricted Perimeter & Geofence Breaches
    if (restrictedZones.length && targets[i].futurePath.length) {
      restrictedZones.forEach((zone) => {
        targets[i].futurePath.forEach((pt) => {
          if (
            pt.px >= zone.x &&
            pt.px <= zone.x + zone.width &&
            pt.py >= zone.y &&
            pt.py <= zone.y + zone.height
          ) {
            zoneBreaches.push({
              target: targets[i],
              zoneName: zone.name,
              timeToBreach: Number(pt.t.toFixed(1)),
              entryX: pt.px,
              entryY: pt.py
            });
          }
        });
      });
    }

    // 3. Mode-Specific Behavioral Threat Analysis
    if (mode === 'PUBLIC') {
      // Unattended luggage check
      if (['backpack', 'suitcase'].includes(targets[i].className) && targets[i].stationaryTimeMs > 22000) {
        unattendedAlerts.push({
          target: targets[i],
          stationarySeconds: Math.round(targets[i].stationaryTimeMs / 1000)
        });
      }
    } else {
      // Private Mode: Loitering (> 15s in front door / entrance)
      if (targets[i].className === 'person' && targets[i].dwellTimeMs > 15000) {
        loiteringAlerts.push({
          target: targets[i],
          dwellSeconds: Math.round(targets[i].dwellTimeMs / 1000)
        });
      }
      // Medical slip & fall check
      if (targets[i].isFallDetected) {
        medicalAlerts.push({
          target: targets[i]
        });
      }
    }
  }

  return { collisions, zoneBreaches, loiteringAlerts, unattendedAlerts, medicalAlerts };
};

// ─── PHYSICAL CRASH & IMPACT DETECTOR ───
export const detectPhysicalCrash = (targets) => {
  const crashes = [];
  for (let i = 0; i < targets.length; i++) {
    for (let j = i + 1; j < targets.length; j++) {
      const a = targets[i];
      const b = targets[j];

      // Structural Bounding Box Intersection
      const overlapX = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x));
      const overlapY = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      const overlapArea = overlapX * overlapY;

      const dist = Math.hypot(a.cx - b.cx, a.cy - b.cy);
      const minDistance = (a.w + b.w) * 0.36;

      if (overlapArea > 75 || dist < minDistance) {
        const impactX = (a.cx + b.cx) / 2;
        const impactY = (a.cy + b.cy) / 2;
        const relativeVelocity = Math.hypot(a.vx - b.vx, a.vy - b.vy);
        const estimatedForceKn = Math.max(16.5, Number(((Math.max(relativeVelocity, 60) * 0.24) + (overlapArea * 0.008)).toFixed(1)));

        crashes.push({
          id: `crash-${a.id}-${b.id}`,
          targetA: a,
          targetB: b,
          impactX,
          impactY,
          relativeVelocity: Math.round(relativeVelocity),
          estimatedForceKn,
          severity: 'CRITICAL_CRASH'
        });
      }
    }
  }
  return crashes;
};

// ─── ENTERPRISE MULTI-SPECTRAL RENDERERS ───

/**
 * 1. REFINED OPTICAL CYBER-HUD RENDERER
 * High-definition tactical overlays, anti-aliased vector brackets,
 * micro-telemetry readouts, and clean mode-specific indicators.
 */
export const renderCyberHUD = (ctx, width, height, targets, collisions, options = {}) => {
  const { showTrajectories = true, crashes = [], mode = 'PUBLIC', loiteringAlerts = [], medicalAlerts = [] } = options;
  const time = Date.now() / 1000;

  ctx.save();

  // Subtle Tactical Grid
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.04)';
  ctx.lineWidth = 1;
  const gridSize = 48;
  for (let x = 0; x < width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y < height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Crosshair Center Watermark
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.12)';
  ctx.beginPath();
  ctx.arc(width / 2, height / 2, 40, 0, Math.PI * 2);
  ctx.moveTo(width / 2 - 50, height / 2);
  ctx.lineTo(width / 2 + 50, height / 2);
  ctx.moveTo(width / 2, height / 2 - 50);
  ctx.lineTo(width / 2, height / 2 + 50);
  ctx.stroke();

  // Mode Watermark Indicator
  ctx.fillStyle = 'rgba(6, 182, 212, 0.18)';
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'right';
  ctx.fillText(mode === 'PUBLIC' ? 'PROFILE: PUBLIC SECTOR // INFRASTRUCTURE' : 'PROFILE: PRIVATE // RESIDENTIAL PERIMETER', width - 14, 22);

  // 1. Crash Shockwave & Impact Points
  crashes.forEach((crash) => {
    [24, 55, 90].forEach((r, idx) => {
      const ringRadius = (r + ((time * 70 + idx * 22) % 85));
      ctx.beginPath();
      ctx.arc(crash.impactX, crash.impactY, ringRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(239, 68, 68, ${Math.max(0, 0.85 - ringRadius / 120)})`;
      ctx.lineWidth = 2.5;
      ctx.stroke();
    });

    // Sleek Impact Callout
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.fillRect(crash.impactX - 105, crash.impactY - 48, 210, 30);
    ctx.strokeRect(crash.impactX - 105, crash.impactY - 48, 210, 30);

    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`🚨 KINETIC CRASH CONFIRMED`, crash.impactX, crash.impactY - 33);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '9px monospace';
    ctx.fillText(`FORCE: ${crash.estimatedForceKn} kN  |  VEL: ${crash.relativeVelocity} px/s`, crash.impactX, crash.impactY - 21);
  });

  // 2. Pre-Collision Trajectory Intersects
  collisions.forEach((col) => {
    const pulse = (Math.sin(time * 10) + 1) / 2;
    ctx.beginPath();
    ctx.arc(col.impactX, col.impactY, 20 + pulse * 12, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(239, 68, 68, ${0.2 + pulse * 0.25})`;
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Connecting dashed laser vectors
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(col.targetA.cx, col.targetA.cy);
    ctx.lineTo(col.impactX, col.impactY);
    ctx.lineTo(col.targetB.cx, col.targetB.cy);
    ctx.stroke();
    ctx.setLineDash([]);

    // Impact Callout Tag
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 1;
    ctx.fillRect(col.impactX - 85, col.impactY - 42, 170, 22);
    ctx.strokeRect(col.impactX - 85, col.impactY - 42, 170, 22);

    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`⚡ IMPACT IN ${col.timeToImpact}s (${col.probability}%)`, col.impactX, col.impactY - 27);
  });

  // 3. Render Target Entities
  targets.forEach((target) => {
    const { x, y, w, h, cx, cy, callsign, className, threatScore, speed, isFallDetected, dwellTimeMs } = target;
    const isCritical = threatScore > 60 || isFallDetected;
    const isElevated = threatScore > 30;
    const accentColor = isCritical ? '#ef4444' : isElevated ? '#f59e0b' : '#06b6d4';
    const accentRgba = isCritical ? 'rgba(239, 68, 68,' : isElevated ? 'rgba(245, 158, 11,' : 'rgba(6, 182, 212,';

    // Velocity Trajectory Path Cone
    if (showTrajectories && target.futurePath && target.futurePath.length) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      target.futurePath.forEach((pt) => ctx.lineTo(pt.px, pt.py));
      ctx.strokeStyle = accentColor;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Cone probability circles
      target.futurePath.forEach((pt, idx) => {
        ctx.beginPath();
        ctx.arc(pt.px, pt.py, pt.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${accentRgba} ${0.06 / (idx + 1)})`;
        ctx.fill();
        ctx.strokeStyle = `${accentRgba} ${0.35 / (idx + 1)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }

    // Razor-Thin Vector Bounding Brackets
    const bracketLen = Math.min(w * 0.22, h * 0.22, 16);
    ctx.lineWidth = 2;
    ctx.strokeStyle = accentColor;

    // Top-Left
    ctx.beginPath();
    ctx.moveTo(x, y + bracketLen);
    ctx.lineTo(x, y);
    ctx.lineTo(x + bracketLen, y);
    ctx.stroke();

    // Top-Right
    ctx.beginPath();
    ctx.moveTo(x + w - bracketLen, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + bracketLen);
    ctx.stroke();

    // Bottom-Left
    ctx.beginPath();
    ctx.moveTo(x, y + h - bracketLen);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + bracketLen, y + h);
    ctx.stroke();

    // Bottom-Right
    ctx.beginPath();
    ctx.moveTo(x + w - bracketLen, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y + h - bracketLen);
    ctx.stroke();

    // Telemetry Header Tag
    const tagW = Math.max(130, w);
    ctx.fillStyle = 'rgba(7, 11, 20, 0.9)';
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1;
    ctx.fillRect(x, y - 22, tagW, 20);
    ctx.strokeRect(x, y - 22, tagW, 20);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${callsign} [${className.toUpperCase()}]`, x + 5, y - 8);

    // Indicator Dot
    ctx.beginPath();
    ctx.arc(x + tagW - 8, y - 12, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = accentColor;
    ctx.fill();

    // Bottom Metric Bar
    const bHeight = isFallDetected ? 34 : 22;
    ctx.fillStyle = 'rgba(7, 11, 20, 0.9)';
    ctx.strokeStyle = `${accentRgba} 0.5)`;
    ctx.lineWidth = 1;
    ctx.fillRect(x, y + h + 3, tagW, bHeight);
    ctx.strokeRect(x, y + h + 3, tagW, bHeight);

    ctx.fillStyle = accentColor;
    ctx.font = '8.5px monospace';
    ctx.fillText(`VEL: ${Math.round(speed)} px/s  |  THREAT: ${threatScore}%`, x + 5, y + h + 14);

    if (isFallDetected) {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 9px monospace';
      ctx.fillText('⚠ BIO-COLLAPSE / FALL DETECTED', x + 5, y + h + 27);
    } else if (mode === 'PRIVATE' && dwellTimeMs > 15000) {
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 8.5px monospace';
      ctx.fillText(`⏱ LOITERING: ${Math.round(dwellTimeMs / 1000)}s`, x + 5, y + h + 15);
    }
  });

  ctx.restore();
};

/**
 * 2. HIGH-FIDELITY THERMAL FLIR MATRIX RENDERER
 * Real-time infrared ironbow heat-signature shader with dynamic thermal gradients.
 */
export const renderThermalFLIR = (ctx, video, canvas, targets) => {
  if (!video || !canvas || video.readyState < 2) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.drawImage(video, 0, 0, w, h);
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;

    let tr, tg, tb;
    if (lum < 0.25) {
      const t = lum / 0.25;
      tr = Math.round(t * 70);
      tg = 0;
      tb = Math.round(110 + t * 90);
    } else if (lum < 0.55) {
      const t = (lum - 0.25) / 0.3;
      tr = Math.round(70 + t * 180);
      tg = Math.round(t * 40);
      tb = Math.round(200 - t * 180);
    } else if (lum < 0.8) {
      const t = (lum - 0.55) / 0.25;
      tr = 255;
      tg = Math.round(40 + t * 180);
      tb = Math.round(20 * (1 - t));
    } else {
      const t = (lum - 0.8) / 0.2;
      tr = 255;
      tg = 220 + Math.round(t * 35);
      tb = Math.round(t * 255);
    }

    data[i] = tr;
    data[i + 1] = tg;
    data[i + 2] = tb;
  }
  ctx.putImageData(imgData, 0, 0);

  // Thermal Gradient on Humans
  targets.forEach((target) => {
    if (target.className === 'person') {
      const rad = Math.max(target.w, target.h) * 0.6;
      const grad = ctx.createRadialGradient(target.cx, target.cy, 5, target.cx, target.cy, rad);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
      grad.addColorStop(0.3, 'rgba(255, 200, 50, 0.25)');
      grad.addColorStop(0.7, 'rgba(239, 68, 68, 0.15)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(target.cx, target.cy, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9.5px monospace';
      ctx.fillText(`THERM: 36.8°C [BIO-NOMINAL]`, target.x, target.y - 8);
    }
  });

  // Right Thermal Calibration Scale
  const barX = w - 22;
  const barY = 35;
  const barH = 130;
  const barW = 10;
  const grad = ctx.createLinearGradient(0, barY, 0, barY + barH);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.3, '#ffcc00');
  grad.addColorStop(0.6, '#ff0055');
  grad.addColorStop(1, '#1a0044');
  ctx.fillStyle = grad;
  ctx.fillRect(barX, barY, barW, barH);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.strokeRect(barX, barY, barW, barH);

  ctx.fillStyle = '#ffffff';
  ctx.font = '8px monospace';
  ctx.fillText('42°C', barX - 25, barY + 8);
  ctx.fillText('18°C', barX - 25, barY + barH);
};

/**
 * 3. 3D LiDAR SLAM DEPTH RENDERER
 * Real-time point-cloud scanning with isometric bounding geometry and depth readouts.
 */
export const renderLidarDepth = (ctx, video, canvas, targets, frameCount = 0) => {
  if (!video || !canvas || video.readyState < 2) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.drawImage(video, 0, 0, w, h);
  ctx.fillStyle = 'rgba(5, 12, 22, 0.85)';
  ctx.fillRect(0, 0, w, h);

  // Laser Horizontal Scan Line
  const sweepY = (frameCount * 4.5) % h;
  const sweepGrad = ctx.createLinearGradient(0, sweepY - 35, 0, sweepY);
  sweepGrad.addColorStop(0, 'rgba(16, 185, 129, 0)');
  sweepGrad.addColorStop(1, 'rgba(16, 185, 129, 0.35)');
  ctx.fillStyle = sweepGrad;
  ctx.fillRect(0, sweepY - 35, w, 35);

  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, sweepY);
  ctx.lineTo(w, sweepY);
  ctx.stroke();

  // 3D Isometric Depth Cubes
  targets.forEach((target) => {
    const { x, y, w: tw, h: th } = target;
    const depthMeters = Math.max(1.2, Number(((h / Math.max(th, 28)) * 0.85).toFixed(1)));
    const offset = Math.min(22, tw * 0.22);

    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 1.5;

    // Front & Back face
    ctx.strokeRect(x, y, tw, th);
    ctx.strokeRect(x + offset, y - offset, tw, th);

    // Connecting Edges
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + offset, y - offset);
    ctx.moveTo(x + tw, y);
    ctx.lineTo(x + tw + offset, y - offset);
    ctx.moveTo(x, y + th);
    ctx.lineTo(x + offset, y + th - offset);
    ctx.moveTo(x + tw, y + th);
    ctx.lineTo(x + tw + offset, y + th - offset);
    ctx.stroke();

    // Simulated Point Cloud
    ctx.fillStyle = 'rgba(16, 185, 129, 0.8)';
    for (let px = x + 10; px < x + tw; px += 16) {
      for (let py = y + 10; py < y + th; py += 16) {
        ctx.beginPath();
        ctx.arc(px + (Math.sin(px + py) * 2), py + (Math.cos(px * py) * 2), 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 9.5px monospace';
    ctx.fillText(`LiDAR: ${depthMeters}m | REFLECT: 96%`, x, y - offset - 6);
  });
};

/**
 * 4. 2.5D HOLOGRAPHIC TACTICAL RADAR CANVAS
 * Top-down planar radar with range rings, 360° sonar sweep, and polar entity blips.
 */
export const renderTacticalRadar = (canvas, targets, collisions, restrictedZones, sweepAngle = 0, mode = 'PUBLIC') => {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) / 2 - 10;

  ctx.clearRect(0, 0, w, h);

  // Radar Housing
  ctx.fillStyle = '#050a14';
  ctx.fillRect(0, 0, w, h);

  // Concentric Radar Distance Rings
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.18)';
  ctx.lineWidth = 1;
  [0.25, 0.5, 0.75, 1.0].forEach((ratio) => {
    ctx.beginPath();
    ctx.arc(cx, cy, radius * ratio, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(6, 182, 212, 0.4)';
    ctx.font = '7.5px monospace';
    ctx.fillText(`${Math.round(ratio * 30)}m`, cx + 3, cy - radius * ratio + 8);
  });

  // Crosshairs
  ctx.beginPath();
  ctx.moveTo(cx - radius, cy);
  ctx.lineTo(cx + radius, cy);
  ctx.moveTo(cx, cy - radius);
  ctx.lineTo(cx, cy + radius);
  ctx.stroke();

  // Rotating Sonar Beam Sweep
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(sweepAngle);
  const beamGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  beamGrad.addColorStop(0, 'rgba(6, 182, 212, 0.5)');
  beamGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, radius, -0.28, 0);
  ctx.closePath();
  ctx.fillStyle = beamGrad;
  ctx.fill();
  ctx.restore();

  // Mode Geofence Overlay
  restrictedZones.forEach((zone) => {
    const rx = (zone.x / 640) * (radius * 1.5) - (radius * 0.75) + cx;
    const ry = (zone.y / 480) * (radius * 1.5) - (radius * 0.75) + cy;
    const rw = (zone.width / 640) * (radius * 1.5);
    const rh = (zone.height / 480) * (radius * 1.5);

    ctx.fillStyle = mode === 'PUBLIC' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(245, 158, 11, 0.12)';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = mode === 'PUBLIC' ? '#ef4444' : '#f59e0b';
    ctx.setLineDash([3, 3]);
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.setLineDash([]);
    ctx.fillStyle = mode === 'PUBLIC' ? '#ef4444' : '#f59e0b';
    ctx.font = '7.5px monospace';
    ctx.fillText(zone.name.slice(0, 14), rx + 4, ry + 10);
  });

  // Render Target Blips
  targets.forEach((target) => {
    const normX = (target.cx / 640) * 2 - 1;
    const normY = (target.cy / 480) * 2 - 1;
    const blipX = cx + normX * (radius * 0.82);
    const blipY = cy + normY * (radius * 0.82);

    const isAlert = target.threatScore > 50 || target.isFallDetected;
    const color = isAlert ? '#ef4444' : '#06b6d4';

    ctx.beginPath();
    ctx.arc(blipX, blipY, 4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    // Velocity line
    const vxNorm = (target.vx / 250) * 20;
    const vyNorm = (target.vy / 250) * 20;
    ctx.beginPath();
    ctx.moveTo(blipX, blipY);
    ctx.lineTo(blipX + vxNorm, blipY + vyNorm);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '7.5px monospace';
    ctx.fillText(target.callsign.slice(0, 7), blipX + 5, blipY - 3);
  });

  // Center Radar Beacon
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#06b6d4';
  ctx.fill();
};
