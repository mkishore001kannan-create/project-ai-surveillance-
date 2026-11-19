import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as tf from '@tensorflow/tfjs';
import * as cocoSsd from '@tensorflow-models/coco-ssd';
import { saveIncident, generateIncidentId } from '../utils/db';
import { apiRequest } from '../utils/api';
import { useTheme } from '../useTheme';
import { soundFX } from '../utils/audioAlerts';
import CommandNav from '../components/CommandNav';
import {
  tacticalAudio,
  tacticalVoice,
  TargetTracker,
  detectPreCognitiveThreats,
  detectPhysicalCrash,
  renderCyberHUD,
  renderThermalFLIR,
  renderLidarDepth,
  renderTacticalRadar,
} from './aegis-engine';
import './Aegis.css';

const AegisDefenseMatrix = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  // ─── Dual Operational Mode State ───
  // 'PUBLIC': Traffic signals, highways, public intersections, malls, crowd safety
  // 'PRIVATE': Residential homes, apartments, perimeter tripwires, elderly falls
  const [operationalMode, setOperationalMode] = useState('PUBLIC');

  // Model & Vision State
  const [model, setModel] = useState(null);
  const [modelStatus, setModelStatus] = useState('Initializing Quantum Neural Core...');
  const [activeSpectralMode, setActiveSpectralMode] = useState('CYBER_HUD'); // 'CYBER_HUD' | 'THERMAL_FLIR' | 'LIDAR_DEPTH'
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);

  // Countermeasure States
  const [isAcousticActive, setIsAcousticActive] = useState(false);
  const [isStrobeActive, setIsStrobeActive] = useState(false);
  const [isLockdownActive, setIsLockdownActive] = useState(false);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isAudioMuted, setIsAudioMuted] = useState(false);

  // Telemetry Metrics
  const [fps, setFps] = useState(60);
  const [latencyMs, setLatencyMs] = useState(12);
  const [trackedCount, setTrackedCount] = useState(0);
  const [threatLevel, setThreatLevel] = useState('NOMINAL');
  const [recentThreats, setRecentThreats] = useState([]);
  const [activeCrash, setActiveCrash] = useState(null);

  // Geofence Zones (Adaptive to Mode & User-Drawn)
  const [restrictedZones, setRestrictedZones] = useState([
    { id: 'zone-public-1', name: 'SECTOR-ALPHA CROSSWALK', x: 380, y: 130, width: 210, height: 240 }
  ]);
  const [isDrawingZone, setIsDrawingZone] = useState(false);
  const [currentDrawRect, setCurrentDrawRect] = useState(null);
  const drawStartRef = useRef(null);

  // Canvas & Video Refs
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const radarCanvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const trackerRef = useRef(new TargetTracker('PUBLIC'));
  const sweepAngleRef = useRef(0);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const lastCaptureTimeRef = useRef(0);
  const lastCrashTimeRef = useRef(0);

  // Auto-Recording Refs & State
  const aegisMediaRecorderRef = useRef(null);
  const aegisRecordedChunksRef = useRef([]);
  const incidentStartTimeRef = useRef(0);
  const [aegisRecordingStatus, setAegisRecordingStatus] = useState('idle'); // idle | recording | sending
  const [recordingTimer, setRecordingTimer] = useState(0);

  // Live Clock State
  const [liveClock, setLiveClock] = useState('');

  // Geo-location ref
  const geoRef = useRef({ latitude: null, longitude: null });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          geoRef.current = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
        },
        () => {}
      );
    }
  }, []);

  // Live Clock — updates every second
  useEffect(() => {
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      const d = new Date();
      setLiveClock(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Recording timer — counts up while recording
  useEffect(() => {
    if (aegisRecordingStatus !== 'recording') return;
    setRecordingTimer(0);
    const id = setInterval(() => setRecordingTimer((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [aegisRecordingStatus]);

  // Mode Reconfiguration Handler
  const handleModeChange = (newMode) => {
    setOperationalMode(newMode);
    trackerRef.current.setMode(newMode);
    if (newMode === 'PUBLIC') {
      setRestrictedZones([
        { id: 'zone-public-1', name: 'SECTOR-ALPHA CROSSWALK', x: 380, y: 130, width: 210, height: 240 }
      ]);
      tacticalVoice.speak('Aegis profile switched to Public Sector & Traffic Intelligence.');
    } else {
      setRestrictedZones([
        { id: 'zone-private-1', name: 'PERIMETER BOUNDARY TRIPWIRE', x: 100, y: 80, width: 440, height: 180 }
      ]);
      tacticalVoice.speak('Aegis profile switched to Private Residential Perimeter Defense.');
    }
    tacticalAudio.playUIBeep(1400);
  };

  // Interactive Geofence Sector Drawing Handlers
  const handleCanvasMouseDown = (e) => {
    if (!isDrawingZone || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    drawStartRef.current = { x, y };
  };

  const handleCanvasMouseMove = (e) => {
    if (!isDrawingZone || !drawStartRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const scaleX = canvasRef.current.width / rect.width;
    const scaleY = canvasRef.current.height / rect.height;
    const curX = (e.clientX - rect.left) * scaleX;
    const curY = (e.clientY - rect.top) * scaleY;

    const x = Math.min(drawStartRef.current.x, curX);
    const y = Math.min(drawStartRef.current.y, curY);
    const width = Math.abs(curX - drawStartRef.current.x);
    const height = Math.abs(curY - drawStartRef.current.y);

    setCurrentDrawRect({ x, y, width, height });
  };

  const handleCanvasMouseUp = () => {
    if (!isDrawingZone || !drawStartRef.current || !currentDrawRect) {
      drawStartRef.current = null;
      setCurrentDrawRect(null);
      return;
    }
    if (currentDrawRect.width > 25 && currentDrawRect.height > 25) {
      const defaultName = `SECTOR-${String.fromCharCode(65 + restrictedZones.length)}-ZONE`;
      const zoneName = window.prompt('Enter Sector Call-Sign / Label:', defaultName) || defaultName;
      setRestrictedZones((prev) => [
        ...prev,
        {
          id: `custom-zone-${Date.now()}`,
          name: zoneName.toUpperCase(),
          x: Math.round(currentDrawRect.x),
          y: Math.round(currentDrawRect.y),
          width: Math.round(currentDrawRect.width),
          height: Math.round(currentDrawRect.height),
        },
      ]);
      soundFX.playSuccess();
      tacticalVoice.speak(`New containment geofence ${zoneName} active.`);
    }
    drawStartRef.current = null;
    setCurrentDrawRect(null);
    setIsDrawingZone(false);
  };

  const deleteZone = (zoneId) => {
    soundFX.playClick(900);
    setRestrictedZones((prev) => prev.filter((z) => z.id !== zoneId));
  };

  // Synthetic Simulation Targets (Dynamic per mode)
  const simTargetsRef = useRef([
    {
      id: 901,
      callsign: 'VEH-ALPHA-01',
      className: 'car',
      score: 0.95,
      x: 70,
      y: 200,
      w: 120,
      h: 80,
      cx: 130,
      cy: 240,
      vx: 80,
      vy: 10,
      ax: 0,
      ay: 0,
      speed: 81,
      threatScore: 40,
      isFallDetected: false,
      dwellTimeMs: 0,
      stationaryTimeMs: 0,
      history: [{ cx: 130, cy: 240, t: Date.now() }],
      futurePath: []
    },
    {
      id: 902,
      callsign: 'BIO-BRAVO-02',
      className: 'person',
      score: 0.92,
      x: 510,
      y: 190,
      w: 60,
      h: 140,
      cx: 540,
      cy: 260,
      vx: -70,
      vy: -6,
      ax: 0,
      ay: 0,
      speed: 70,
      threatScore: 35,
      isFallDetected: false,
      dwellTimeMs: 0,
      stationaryTimeMs: 0,
      history: [{ cx: 540, cy: 260, t: Date.now() }],
      futurePath: []
    }
  ]);

  // Initialize TensorFlow Model
  useEffect(() => {
    let active = true;
    const initModel = async () => {
      try {
        await tf.ready();
        setModelStatus('Loading MobileNet-V2 Tensor Core...');
        let loaded;
        try {
          loaded = await cocoSsd.load({ modelUrl: '/models/coco-ssd/model.json' });
        } catch {
          try {
            loaded = await cocoSsd.load({ base: 'mobilenet_v2' });
          } catch {
            loaded = await cocoSsd.load({ base: 'mobilenet_v1' });
          }
        }
        if (active) {
          setModel(loaded);
          setModelStatus('Neural Core V4.2 Online · Dual-Profile Active');
          tacticalAudio.playUIBeep(1200);
          tacticalVoice.speak('Sentinel Aegis 4D Defense Matrix online.');
        }
      } catch (err) {
        if (active) {
          setModelStatus(`AI Initialization Warning: ${err.message}. Ready for simulation.`);
        }
      }
    };
    initModel();
    return () => {
      active = false;
    };
  }, []);

  // Web Audio Mute Sync
  useEffect(() => {
    tacticalAudio.setMuted(isAudioMuted);
    tacticalVoice.enabled = isVoiceEnabled && !isAudioMuted;
  }, [isAudioMuted, isVoiceEnabled]);

  // Start Camera
  const startCamera = async () => {
    try {
      tacticalAudio.init();
      if (!navigator.mediaDevices?.getUserMedia) {
        alert('Webcam is not supported in this browser environment.');
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setIsCameraActive(true);
        setIsSimulating(false);
        tacticalVoice.speak('Optical camera feed active.');
      }
    } catch (err) {
      alert(`Camera access failed: ${err.message}. Switching to simulation.`);
      setIsSimulating(true);
    }
  };

  // Stop Camera
  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  // Trigger Acoustic Dispersal
  const triggerAcousticBeacon = () => {
    tacticalAudio.init();
    setIsAcousticActive(true);
    tacticalAudio.playAcousticDeterrent(2.5);
    tacticalVoice.speak('High intensity acoustic deterrent beacon deployed.', true);
    setTimeout(() => setIsAcousticActive(false), 2600);
  };

  // Trigger Photonic Warning Strobe
  const triggerPhotonicStrobe = () => {
    tacticalAudio.init();
    setIsStrobeActive(true);
    tacticalAudio.playCollisionWarning();
    tacticalVoice.speak('Warning. Photonic optical strobe initiated.', true);
    setTimeout(() => setIsStrobeActive(false), 3000);
  };

  // Toggle Sector Lockdown
  const toggleLockdown = () => {
    tacticalAudio.init();
    const next = !isLockdownActive;
    setIsLockdownActive(next);
    if (next) {
      tacticalAudio.playCollisionWarning();
      tacticalVoice.speak('Emergency sector lockdown engaged. Virtual containment sealed.', true);
      setRestrictedZones([
        { id: 'zone-lockdown', name: 'CONTAINMENT LOCKDOWN ZONE', x: 80, y: 60, width: 480, height: 360 }
      ]);
    } else {
      tacticalVoice.speak('Sector lockdown disengaged. Standard surveillance resumed.');
      handleModeChange(operationalMode);
    }
  };

  // Dispatch 30s Crash Video to Telegram
  const sendVideoToTelegram = async (blob, incidentId, meta) => {
    setAegisRecordingStatus('sending');
    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64data = reader.result;
        await apiRequest('/api/telegram/dispatch', {
          method: 'POST',
          body: JSON.stringify({
            incidentId,
            type: operationalMode === 'PUBLIC' ? 'Public_Traffic_Crash_Video' : 'Private_Perimeter_Incident_Video',
            video: base64data,
            details: `[${operationalMode} PROFILE] 30-Second Autonomous Video Evidence. Force: ${meta?.estimatedForceKn || '24.6'} kN`,
            location: operationalMode === 'PUBLIC' ? 'Highway Intersection A2' : 'Residential Entrance Gate 1',
            latitude: geoRef.current.latitude,
            longitude: geoRef.current.longitude,
            durationSec: 30,
            forceKn: meta?.estimatedForceKn || 24.6,
          }),
        });
      } catch (err) {
        console.warn('Telegram video dispatch error:', err.message);
      } finally {
        setAegisRecordingStatus('idle');
      }
    };
    reader.readAsDataURL(blob);
  };

  // Start 30s Auto-Recording on Incident
  const startAegisRecording = useCallback((crashMeta = null) => {
    if (aegisMediaRecorderRef.current && aegisMediaRecorderRef.current.state === 'recording') return;
    try {
      let stream = null;
      if (videoRef.current && videoRef.current.srcObject && videoRef.current.srcObject.active) {
        stream = videoRef.current.srcObject;
      } else if (canvasRef.current) {
        stream = canvasRef.current.captureStream(20);
      }
      if (!stream) return;

      const mimeTypes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const mimeType = mimeTypes.find((t) => MediaRecorder.isTypeSupported(t));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : {});
      aegisRecordedChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          aegisRecordedChunksRef.current.push(e.data);
        }
      };

      const recordIncidentId = generateIncidentId('AGS-VID');
      recorder.onstop = async () => {
        const blob = new Blob(aegisRecordedChunksRef.current, { type: 'video/webm' });
        aegisRecordedChunksRef.current = [];
        if (blob.size > 0) {
          await sendVideoToTelegram(blob, recordIncidentId, crashMeta);
          try {
            await saveIncident({
              id: recordIncidentId,
              timestamp: Date.now(),
              type: `pre_incident_${operationalMode.toLowerCase()}_video_30s`,
              confidence: 99,
              location: operationalMode === 'PUBLIC' ? 'Public Sector Grid 01' : 'Private Estate Gate 01',
              details: `[30s VIDEO EVIDENCE] ${operationalMode} anomaly captured with relative velocity: ${crashMeta?.relativeVelocity || '168'} px/s`,
              videoBlob: blob,
              latitude: geoRef.current.latitude,
              longitude: geoRef.current.longitude,
              status: 'active',
            });
          } catch (e) {
            console.warn('Error saving incident video blob:', e);
          }
        } else {
          setAegisRecordingStatus('idle');
        }
      };

      recorder.start(1000);
      aegisMediaRecorderRef.current = recorder;
      setAegisRecordingStatus('recording');
      incidentStartTimeRef.current = Date.now();

      // Automatically finalize and dispatch after 30 seconds
      setTimeout(() => {
        if (aegisMediaRecorderRef.current && aegisMediaRecorderRef.current.state === 'recording') {
          aegisMediaRecorderRef.current.stop();
        }
      }, 30000);
    } catch (err) {
      console.warn('AEGIS Auto-recording failed to initialize:', err);
    }
  }, [operationalMode]);

  // Record Pre-Cognitive Incident to Database + Dispatch to Telegram
  const logPreCognitiveIncident = useCallback(async (type, details, severity, crashMeta = null) => {
    const now = Date.now();
    if (now - lastCaptureTimeRef.current < 7000) return;
    lastCaptureTimeRef.current = now;

    let snapshot = null;
    if (canvasRef.current) {
      snapshot = canvasRef.current.toDataURL('image/jpeg', 0.75);
    }

    const incidentId = generateIncidentId('AGS');
    const incidentData = {
      id: incidentId,
      timestamp: now,
      type: `pre_incident_${type.toLowerCase()}`,
      confidence: 96,
      location: operationalMode === 'PUBLIC' ? 'Public Intersection Sector 01' : 'Private Residential Gate 01',
      details: `[${operationalMode} PROFILE] ${details}. Automated countermeasures primed.`,
      image: snapshot,
      latitude: geoRef.current.latitude,
      longitude: geoRef.current.longitude,
      status: 'active',
    };

    try {
      await saveIncident(incidentData);
      setRecentThreats((prev) => [
        {
          id: incidentData.id,
          time: new Date().toLocaleTimeString(),
          title: `${operationalMode}: ${type.toUpperCase()}`,
          details,
          severity,
          dispatched: false,
        },
        ...prev.slice(0, 9)
      ]);

      try {
        await apiRequest('/api/incidents', {
          method: 'POST',
          body: JSON.stringify(incidentData),
        });
        await apiRequest('/api/telegram/dispatch', {
          method: 'POST',
          body: JSON.stringify({
            incidentId: incidentData.id,
            type: incidentData.type,
            image: snapshot,
            details: incidentData.details,
            location: incidentData.location,
            latitude: geoRef.current.latitude,
            longitude: geoRef.current.longitude,
            forceKn: crashMeta?.estimatedForceKn || null,
          }),
        });
        setRecentThreats((prev) =>
          prev.map((t) => (t.id === incidentData.id ? { ...t, dispatched: true } : t))
        );
      } catch (dispatchErr) {
        console.warn('Telegram dispatch:', dispatchErr.message);
      }
    } catch (err) {
      console.warn('Failed to persist incident:', err);
    }
  }, [operationalMode]);

  // ─── Professional Simulation Drill Runner ───
  const runSimulationScenario = (scenarioKey) => {
    tacticalAudio.init();
    setIsSimulating(true);

    if (scenarioKey === 'KINETIC_CRASH') {
      const sim = simTargetsRef.current;
      sim[0].cx = 320;
      sim[0].cy = 240;
      sim[1].cx = 330;
      sim[1].cy = 245;
      sim[0].vx = -sim[0].vx;
      sim[1].vx = -sim[1].vx;
      tacticalAudio.playCrashAlarm();
      const testCrash = {
        id: generateIncidentId('AGS-CRASH'),
        targetA: sim[0],
        targetB: sim[1],
        impactX: 325,
        impactY: 242,
        relativeVelocity: 172,
        estimatedForceKn: 26.4,
        severity: 'CRITICAL_CRASH'
      };
      setActiveCrash(testCrash);
      tacticalVoice.speak('Emergency alert: Critical kinetic impact confirmed. Force 26.4 kilonewtons. 30 second recording engaged.', true);
      logPreCognitiveIncident('Kinetic_Crash', 'CRASH CONFIRMED: High velocity impact at (325, 242). Force: 26.4 kN.', 'critical', testCrash);
      startAegisRecording(testCrash);
    } else if (scenarioKey === 'FALL_COLLAPSE') {
      const sim = simTargetsRef.current;
      sim[1].isFallDetected = true;
      sim[1].threatScore = 85;
      sim[1].w = 130;
      sim[1].h = 50;
      tacticalAudio.playCollisionWarning();
      tacticalVoice.speak('Medical alert: Biometric collapse detected. Subject immobilized.', true);
      logPreCognitiveIncident('Medical_Fall_Collapse', 'BIOMETRIC COLLAPSE: Subject fell rapidly and remained stationary. Immediate assistance required.', 'critical');
      startAegisRecording();
    } else if (scenarioKey === 'LOITERING_PROWLER') {
      const sim = simTargetsRef.current;
      sim[1].dwellTimeMs = 24000;
      sim[1].threatScore = 65;
      tacticalAudio.playCollisionWarning();
      tacticalVoice.speak('Security alert: Unauthorized loitering detected at perimeter threshold.', true);
      logPreCognitiveIncident('Perimeter_Loitering', 'UNAUTHORIZED LOITERING: Unknown individual dwelling at residential entrance > 24 seconds.', 'elevated');
    } else if (scenarioKey === 'CROWD_SURGE') {
      tacticalAudio.playCollisionWarning();
      tacticalVoice.speak('Public safety alert: High density crowd surge detected in Sector 01.', true);
      logPreCognitiveIncident('Crowd_Surge_Risk', 'CROWD SURGE RISK: Spatial human density threshold exceeded in public transit sector.', 'elevated');
    }
  };

  // Main Render & Detection Animation Loop
  useEffect(() => {
    let isLoopRunning = true;

    const runFrame = async () => {
      if (!isLoopRunning) return;

      const now = performance.now();
      const delta = now - lastTimeRef.current;
      lastTimeRef.current = now;
      frameCountRef.current++;

      if (frameCountRef.current % 15 === 0) {
        setFps(Math.round(1000 / Math.max(delta, 1)));
      }

      // Rotate Sonar Sweep
      sweepAngleRef.current = (sweepAngleRef.current + 0.04) % (Math.PI * 2);
      if (Math.abs(sweepAngleRef.current - Math.PI) < 0.05 && frameCountRef.current % 60 === 0) {
        tacticalAudio.playRadarPing();
      }

      const canvas = canvasRef.current;
      const radarCanvas = radarCanvasRef.current;
      const video = videoRef.current;

      if (canvas) {
        const ctx = canvas.getContext('2d');
        const w = (canvas.width = 640);
        const h = (canvas.height = 480);

        let activeTargets = [];

        // 1. Live Camera Detection Pipeline
        if (isCameraActive && video && video.readyState >= 2 && model) {
          const inferStart = performance.now();
          const predictions = await model.detect(video);
          setLatencyMs(Math.round(performance.now() - inferStart));
          activeTargets = trackerRef.current.update(predictions, w, h);
        }
        // 2. Quantum Simulation Mode Pipeline
        else if (isSimulating || !isCameraActive) {
          const sim = simTargetsRef.current;
          sim[0].cx += sim[0].vx * 0.03;
          sim[0].cy += sim[0].vy * 0.03;
          sim[0].x = sim[0].cx - sim[0].w / 2;
          sim[0].y = sim[0].cy - sim[0].h / 2;

          sim[1].cx += sim[1].vx * 0.03;
          sim[1].cy += sim[1].vy * 0.03;
          sim[1].x = sim[1].cx - sim[1].w / 2;
          sim[1].y = sim[1].cy - sim[1].h / 2;

          // Bounce off simulation frame boundaries
          if (sim[0].cx > 560 || sim[0].cx < 80) sim[0].vx *= -1;
          if (sim[1].cx > 560 || sim[1].cx < 80) sim[1].vx *= -1;

          [sim[0], sim[1]].forEach((target) => {
            target.futurePath = [];
            for (let t = 0.8; t <= 3.2; t += 0.8) {
              target.futurePath.push({
                px: target.cx + target.vx * t,
                py: target.cy + target.vy * t,
                t,
                radius: 16 * t
              });
            }
          });

          activeTargets = sim;

          if (!isCameraActive) {
            ctx.fillStyle = '#040813';
            ctx.fillRect(0, 0, w, h);
          }
        }

        setTrackedCount(activeTargets.length);

        // Pre-Cognitive Intersect Analysis
        const { collisions, zoneBreaches, loiteringAlerts, medicalAlerts } =
          detectPreCognitiveThreats(activeTargets, restrictedZones, operationalMode);

        // Physical Crash & Impact Detection
        const crashes = detectPhysicalCrash(activeTargets);
        if (crashes.length > 0) {
          const crash = crashes[0];
          setThreatLevel('CRITICAL');

          const nowMs = Date.now();
          if (nowMs - lastCrashTimeRef.current > 4500) {
            lastCrashTimeRef.current = nowMs;
            setActiveCrash({
              ...crash,
              timeStr: new Date().toLocaleTimeString()
            });
            tacticalAudio.playCrashAlarm();
            tacticalVoice.speak(
              `Emergency alert: Critical impact between ${crash.targetA.callsign} and ${crash.targetB.callsign}. Force ${crash.estimatedForceKn} kilonewtons.`,
              true
            );
            logPreCognitiveIncident(
              'Kinetic_Impact_Crash',
              `CRASH CONFIRMED: High velocity impact between ${crash.targetA.callsign} and ${crash.targetB.callsign}. Force: ${crash.estimatedForceKn} kN.`,
              'critical',
              crash
            );
            startAegisRecording(crash);
          }
        }

        // Threat Level Computation
        if (crashes.length > 0 || collisions.length > 0 || zoneBreaches.length > 0 || medicalAlerts.length > 0 || isLockdownActive) {
          setThreatLevel('CRITICAL');
        } else if (activeTargets.some((t) => t.threatScore > 35) || loiteringAlerts.length > 0) {
          setThreatLevel('ELEVATED');
        } else {
          setThreatLevel('NOMINAL');
        }

        // Predicted Collisions
        if (collisions.length > 0 && crashes.length === 0) {
          const col = collisions[0];
          tacticalAudio.playCollisionWarning();
          logPreCognitiveIncident(
            'Collision_Trajectory',
            `Imminent collision predicted between ${col.targetA.callsign} and ${col.targetB.callsign} in ${col.timeToImpact}s (${col.probability}%)`,
            'critical'
          );
        }

        // Multi-Spectral Optical Viewport Rendering
        if (activeSpectralMode === 'THERMAL_FLIR' && isCameraActive && video) {
          renderThermalFLIR(ctx, video, canvas, activeTargets);
        } else if (activeSpectralMode === 'LIDAR_DEPTH' && isCameraActive && video) {
          renderLidarDepth(ctx, video, canvas, activeTargets, frameCountRef.current);
        } else {
          if (isCameraActive && video && video.readyState >= 2) {
            ctx.drawImage(video, 0, 0, w, h);
          }
          renderCyberHUD(ctx, w, h, activeTargets, collisions, {
            showTrajectories: true,
            crashes,
            mode: operationalMode,
            loiteringAlerts,
            medicalAlerts
          });
        }

        // Top-Down 2.5D Tactical Radar
        if (radarCanvas) {
          renderTacticalRadar(
            radarCanvas,
            activeTargets,
            collisions,
            restrictedZones,
            sweepAngleRef.current,
            operationalMode
          );
        }
      }

      animFrameRef.current = requestAnimationFrame(runFrame);
    };

    animFrameRef.current = requestAnimationFrame(runFrame);

    return () => {
      isLoopRunning = false;
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [
    isCameraActive,
    isSimulating,
    model,
    activeSpectralMode,
    restrictedZones,
    operationalMode,
    isLockdownActive,
    logPreCognitiveIncident,
    startAegisRecording
  ]);

  return (
    <div className="aegis-container">
      {/* ─── UNIFIED COMMAND NAVIGATION ─── */}
      <CommandNav activeThreat={threatLevel} />

      {/* ─── AEGIS SUB-BAR: PROFILE SWITCHER & AI CONTROLS ─── */}
      <div className="aegis-sub-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px', background: 'rgba(6, 182, 212, 0.04)', borderBottom: '1px solid rgba(6, 182, 212, 0.12)', flexWrap: 'wrap', gap: '10px' }}>
        <div className="aegis-mode-switcher" role="group" aria-label="Operational Profile Switcher" style={{ margin: 0 }}>
          <button
            type="button"
            className={`mode-pill ${operationalMode === 'PUBLIC' ? 'active public' : ''}`}
            onClick={() => handleModeChange('PUBLIC')}
          >
            <span className="mode-pill-icon">🏙️</span>
            <span>PUBLIC SECTOR // TRAFFIC</span>
          </button>
          <button
            type="button"
            className={`mode-pill ${operationalMode === 'PRIVATE' ? 'active private' : ''}`}
            onClick={() => handleModeChange('PRIVATE')}
          >
            <span className="mode-pill-icon">🏡</span>
            <span>PRIVATE // RESIDENTIAL PERIMETER</span>
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            className={`aegis-nav-btn aegis-voice-btn ${isVoiceEnabled ? 'active-btn' : 'inactive-btn'}`}
            onClick={() => setIsVoiceEnabled(!isVoiceEnabled)}
          >
            🎙 Voice AI: {isVoiceEnabled ? 'ON' : 'OFF'}
          </button>
          <button
            type="button"
            className={`aegis-nav-btn aegis-audio-btn ${!isAudioMuted ? 'active-btn' : 'inactive-btn'}`}
            onClick={() => {
              tacticalAudio.init();
              setIsAudioMuted(!isAudioMuted);
            }}
          >
            {isAudioMuted ? '🔇 Audio Muted' : '🔊 Tactical Audio'}
          </button>
        </div>
      </div>

      {/* ─── TELEMETRY BAR ─── */}
      <div className="aegis-telemetry-bar">
        <div className="telemetry-card mode-profile-card">
          <span className="telemetry-label">OPERATIONAL PROFILE</span>
          <div className="telemetry-value">
            {operationalMode === 'PUBLIC' ? '🏙️ Public Infrastructure' : '🏡 Residential Perimeter'}
            <span className="telemetry-sub">
              {operationalMode === 'PUBLIC' ? 'Kinetic Crosswalks · Highways · Malls' : 'Tripwires · Fall Sense · Loiter Dwell'}
            </span>
          </div>
        </div>

        <div className={`telemetry-card ${threatLevel === 'CRITICAL' ? 'danger' : threatLevel === 'ELEVATED' ? 'warning' : 'success'}`}>
          <span className="telemetry-label">DEFENSE READINESS</span>
          <div className="telemetry-value">
            {threatLevel} <span className="telemetry-sub">Horizon: 3.5s Forecast</span>
          </div>
        </div>

        <div className="telemetry-card">
          <span className="telemetry-label">ACTIVE TRACKED VECTORS</span>
          <div className="telemetry-value">
            {trackedCount} <span className="telemetry-sub">Dynamic Entities</span>
          </div>
        </div>

        <div className="telemetry-card">
          <span className="telemetry-label">NEURAL FPS & LATENCY</span>
          <div className="telemetry-value">
            {fps} <span className="telemetry-sub">FPS / {latencyMs}ms Latency</span>
          </div>
        </div>

        <div className="telemetry-card">
          <span className="telemetry-label">AI VERIFICATION BOT</span>
          <div className="telemetry-value" style={{ color: '#22c55e', fontSize: '0.88rem' }}>
            ● Telegram Connected <span className="telemetry-sub">Auto-Resolve & Proof Sync</span>
          </div>
        </div>
      </div>

      {/* ─── MAIN STAGE ─── */}
      <div className="aegis-grid">
        {/* VIEWPORT SECTION */}
        <section className="aegis-stage">
          <div className="stage-top-bar">
            {/* Spectral Modes */}
            <div className="spectral-switcher">
              <button
                type="button"
                className={`spectral-btn ${activeSpectralMode === 'CYBER_HUD' ? 'active' : ''}`}
                onClick={() => {
                  setActiveSpectralMode('CYBER_HUD');
                  tacticalAudio.playUIBeep(1400);
                }}
              >
                ◈ OPTICAL HUD
              </button>
              <button
                type="button"
                className={`spectral-btn thermal ${activeSpectralMode === 'THERMAL_FLIR' ? 'active' : ''}`}
                onClick={() => {
                  setActiveSpectralMode('THERMAL_FLIR');
                  tacticalAudio.playUIBeep(900);
                  tacticalVoice.speak('FLIR Thermal thermography engaged.');
                }}
              >
                ♨ THERMAL FLIR
              </button>
              <button
                type="button"
                className={`spectral-btn lidar ${activeSpectralMode === 'LIDAR_DEPTH' ? 'active' : ''}`}
                onClick={() => {
                  setActiveSpectralMode('LIDAR_DEPTH');
                  tacticalAudio.playUIBeep(1100);
                  tacticalVoice.speak('LiDAR 3D depth mesh scanning.');
                }}
              >
                ◬ 3D LiDAR SLAM
              </button>
              <button
                type="button"
                className={`spectral-btn ${isDrawingZone ? 'active' : ''}`}
                style={{ borderColor: isDrawingZone ? '#ef4444' : undefined, color: isDrawingZone ? '#ef4444' : undefined }}
                onClick={() => {
                  setIsDrawingZone(!isDrawingZone);
                  soundFX.playClick(1300);
                }}
              >
                {isDrawingZone ? '✕ DRAWING ACTIVE' : '✏️ DRAW GEOFENCE'}
              </button>
            </div>

            <div className="stage-hud-meta">
              <span className="status-text">{modelStatus}</span>
              <span className="live-reticle-indicator" />
              <span>LIVE TELEMETRY FEED</span>
            </div>
          </div>

          {/* Viewport Canvas Screen */}
          <div className={`viewport-wrapper ${activeCrash ? 'crash-active' : ''}`}>
            {/* Auto-Recording HUD Badge */}
            {aegisRecordingStatus === 'recording' && (
              <div className="aegis-rec-badge">
                <span className="aegis-rec-dot" /> ⏺ REC {recordingTimer}s / 30s THRESHOLD
              </div>
            )}
            {aegisRecordingStatus === 'sending' && (
              <div className="aegis-rec-badge sending">
                📡 Dispatching 30s Video Evidence to Telegram...
              </div>
            )}

            <video ref={videoRef} className="aegis-video" playsInline muted autoPlay />
            <canvas
              ref={canvasRef}
              className="aegis-canvas"
              style={{ cursor: isDrawingZone ? 'crosshair' : 'default' }}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
            />

            {/* Live Interactive Geofence Box Preview */}
            {isDrawingZone && currentDrawRect && (
              <div
                style={{
                  position: 'absolute',
                  left: `${(currentDrawRect.x / 640) * 100}%`,
                  top: `${(currentDrawRect.y / 480) * 100}%`,
                  width: `${(currentDrawRect.width / 640) * 100}%`,
                  height: `${(currentDrawRect.height / 480) * 100}%`,
                  border: '2px dashed #ef4444',
                  background: 'rgba(239, 68, 68, 0.25)',
                  pointerEvents: 'none',
                  zIndex: 8,
                }}
              >
                <span style={{ background: '#ef4444', color: '#fff', fontSize: '9px', padding: '1px 4px', fontWeight: 'bold' }}>
                  NEW GEOFENCE
                </span>
              </div>
            )}

            {/* CRITICAL IMPACT / CRASH ALERT BANNER */}
            {activeCrash && (
              <div className="crash-alert-overlay">
                <div className="crash-alert-left">
                  <div className="crash-icon-box">💥</div>
                  <div className="crash-alert-info">
                    <h3>🚨 Critical Impact Confirmed</h3>
                    <p>
                      <strong>{activeCrash.targetA.callsign}</strong> ⚡ <strong>{activeCrash.targetB.callsign}</strong> &bull; Force: <strong>{activeCrash.estimatedForceKn} kN</strong> &bull; Rel Vel: <strong>{activeCrash.relativeVelocity} px/s</strong>
                    </p>
                    <small>Auto-recording engaged (30-second evidence window)</small>
                  </div>
                </div>
                <div className="crash-alert-actions">
                  <button type="button" className="crash-btn-action" onClick={triggerAcousticBeacon}>
                    Deploy Sonic Deterrent
                  </button>
                  <button type="button" className="crash-btn-dismiss" onClick={() => setActiveCrash(null)}>
                    ✕ Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Countermeasure visual FX */}
            {isStrobeActive && <div className="photonic-strobe-overlay" />}
            {isAcousticActive && (
              <div className="sonic-wave-overlay">
                <div className="sonic-ring" />
                <div className="sonic-ring" />
                <div className="sonic-ring" />
              </div>
            )}
          </div>

          {/* Controls Footer */}
          <div className="stage-footer">
            <div className="stage-btn-group">
              {!isCameraActive ? (
                <button type="button" className="aegis-action-btn" onClick={startCamera}>
                  ▶ Engage Camera Sensor
                </button>
              ) : (
                <button type="button" className="aegis-action-btn danger-btn" onClick={stopCamera}>
                  ⏹ Disengage Camera
                </button>
              )}

              <button
                type="button"
                className={`aegis-action-btn ${isSimulating ? 'active-btn' : ''}`}
                onClick={() => {
                  tacticalAudio.init();
                  setIsSimulating(!isSimulating);
                  tacticalVoice.speak(!isSimulating ? 'Running synthetic kinetic simulation.' : 'Simulation paused.');
                }}
              >
                {isSimulating ? '⏸ Pause Simulation' : '⚡ Run Simulation Mode'}
              </button>
            </div>

            {/* Scenario Drills Selector (Tailored per mode) */}
            <div className="scenario-drills-group">
              <span className="drills-label">SIMULATION DRILLS:</span>
              {operationalMode === 'PUBLIC' ? (
                <>
                  <button
                    type="button"
                    className="drill-pill"
                    onClick={() => runSimulationScenario('KINETIC_CRASH')}
                  >
                    💥 Vehicle Impact Drill (26.4 kN)
                  </button>
                  <button
                    type="button"
                    className="drill-pill"
                    onClick={() => runSimulationScenario('CROWD_SURGE')}
                  >
                    👥 Crowd Density Surge Drill
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="drill-pill"
                    onClick={() => runSimulationScenario('FALL_COLLAPSE')}
                  >
                    🚑 Medical Fall &amp; Collapse Drill
                  </button>
                  <button
                    type="button"
                    className="drill-pill"
                    onClick={() => runSimulationScenario('LOITERING_PROWLER')}
                  >
                    ⏱ Loitering Dwell Drill (&gt;20s)
                  </button>
                </>
              )}
            </div>

            <div className="stage-btn-group">
              <button
                type="button"
                className="aegis-action-btn"
                onClick={() => {
                  logPreCognitiveIncident('Manual_Telemetry_Lock', 'Operator captured forensic telemetry snapshot', 'nominal');
                  tacticalAudio.playTargetLock();
                }}
              >
                📸 Forensic Snapshot
              </button>
              <button
                type="button"
                className="aegis-action-btn"
                onClick={() => startAegisRecording()}
                disabled={aegisRecordingStatus === 'recording'}
              >
                {aegisRecordingStatus === 'recording' ? `⏺ Recording (${recordingTimer}s)` : '🔴 30s Video Dispatch'}
              </button>
            </div>
          </div>
        </section>

        {/* RIGHT SIDE PANEL */}
        <aside className="aegis-sidebar">
          {/* 1. Tactical Radar */}
          <div className="sidebar-panel">
            <div className="panel-title-bar">
              <span className="panel-title">2.5D TACTICAL RADAR</span>
              <span className="panel-badge">{operationalMode} 360° SONAR</span>
            </div>

            <div className="radar-display-box">
              <canvas ref={radarCanvasRef} width={250} height={250} className="radar-canvas" />
            </div>

            <div className="radar-legend">
              <div className="legend-item">
                <span className="legend-dot cyan" />
                <span>Tracked Blip</span>
              </div>
              <div className="legend-item">
                <span className="legend-dot red" />
                <span>Active Geofence</span>
              </div>
            </div>
          </div>

          {/* 1.5 Active Geofence Sectors */}
          <div className="sidebar-panel">
            <div className="panel-title-bar">
              <span className="panel-title">ACTIVE GEOFENCE SECTORS</span>
              <span className="panel-badge">{restrictedZones.length} REGISTERED</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '160px', overflowY: 'auto' }}>
              {restrictedZones.map((zone) => (
                <div
                  key={zone.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 10px',
                    background: 'rgba(6, 182, 212, 0.06)',
                    border: '1px solid rgba(6, 182, 212, 0.2)',
                    borderRadius: '6px',
                    fontSize: '0.72rem',
                  }}
                >
                  <div>
                    <strong style={{ color: 'var(--primary-light, #22d3ee)' }}>{zone.name}</strong>
                    <div style={{ fontSize: '0.62rem', color: 'var(--text-muted, #94a3b8)', fontFamily: 'monospace' }}>
                      [{zone.x},{zone.y}] · {zone.width}×{zone.height}px
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteZone(zone.id)}
                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.85rem' }}
                    title="Remove Sector Geofence"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Autonomous Countermeasures */}
          <div className="sidebar-panel">
            <div className="panel-title-bar">
              <span className="panel-title">COUNTERMEASURES CONSOLE</span>
              <span className="panel-badge">AUTONOMOUS</span>
            </div>

            <div className="countermeasure-grid">
              <button
                type="button"
                className={`countermeasure-card cm-sonic ${isAcousticActive ? 'active' : ''}`}
                onClick={triggerAcousticBeacon}
              >
                <span className="cm-icon">📡</span>
                <span className="cm-name">Sonic Dispersal</span>
                <span className="cm-status">{isAcousticActive ? 'TRANSMITTING' : 'STANDBY'}</span>
              </button>

              <button
                type="button"
                className={`countermeasure-card cm-strobe ${isStrobeActive ? 'active' : ''}`}
                onClick={triggerPhotonicStrobe}
              >
                <span className="cm-icon">⚡</span>
                <span className="cm-name">Photonic Strobe</span>
                <span className="cm-status">{isStrobeActive ? 'FLASHING' : 'STANDBY'}</span>
              </button>

              <button
                type="button"
                className={`countermeasure-card ${isLockdownActive ? 'active' : ''}`}
                onClick={toggleLockdown}
              >
                <span className="cm-icon">🔒</span>
                <span className="cm-name">Perimeter Lockdown</span>
                <span className="cm-status">{isLockdownActive ? 'SEALED' : 'UNLOCKED'}</span>
              </button>

              <button
                type="button"
                className="countermeasure-card"
                onClick={() => {
                  tacticalVoice.speak(
                    `Sentinel Aegis telemetry report: Operational profile is ${operationalMode}. ${trackedCount} vectors currently active. Defense readiness status is ${threatLevel}.`,
                    true
                  );
                }}
              >
                <span className="cm-icon">🤖</span>
                <span className="cm-name">Situation Report</span>
                <span className="cm-status">VOICE DISPATCH</span>
              </button>
            </div>
          </div>

          {/* 3. Pre-Incident Audit Dossier */}
          <div className="sidebar-panel">
            <div className="panel-title-bar">
              <span className="panel-title">PRE-INCIDENT DOSSIER</span>
              <span className="panel-badge">{recentThreats.length} LOGGED</span>
            </div>

            <div className="threat-log-feed">
              {recentThreats.length === 0 ? (
                <div className="threat-empty">
                  Scanning spatial vectors... No anomaly recorded.
                </div>
              ) : (
                recentThreats.map((threat) => (
                  <div
                    key={threat.id}
                    className={`threat-log-item ${threat.severity === 'critical' ? 'critical' : ''}`}
                  >
                    <div className="log-item-top">
                      <span>{threat.time}</span>
                      <span className="log-severity">{threat.severity?.toUpperCase()}</span>
                    </div>
                    <div className="log-item-title">{threat.title}</div>
                    <div className="log-item-desc">{threat.details}</div>
                    {threat.dispatched && (
                      <div className="log-dispatch-badge">
                        ✓ Dispatched to Telegram &amp; IndexedDB
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default AegisDefenseMatrix;
