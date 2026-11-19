// ─── Sentinel Structured Incident ID Generator ────────────────────────────────
// Format: HHMM:DDMMYY:NNN  (e.g. 1521:171126:040)
// NNN = per-day sequential count stored in localStorage
const getIncidentSeqNo = () => {
  const today = new Date().toLocaleDateString('en-GB').replace(/\//g, '');
  const storageKey = 'sentinel_incident_seq_' + today;
  const prev = parseInt(localStorage.getItem(storageKey) || '0', 10);
  const next = prev + 1;
  localStorage.setItem(storageKey, String(next));
  return String(next).padStart(3, '0');
};

export const generateIncidentId = (prefix = '') => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const mon = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  const seq = getIncidentSeqNo();
  const base = `${hh}${mm}:${dd}${mon}${yy}:${seq}`;
  return prefix ? `${prefix}-${base}` : base;
};

const DB_NAME = 'SafetyMonitoringDB';
const STORE_NAME = 'incidents';
const DB_VERSION = 1;

const initDB = () => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => reject('IndexedDB error: ' + event.target.error);

    request.onsuccess = (event) => resolve(event.target.result);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
};

export const saveIncident = async (incident) => {
  let videoUrl = incident.videoUrl || null;
  if (incident.videoBlob && !videoUrl) {
    try {
      videoUrl = URL.createObjectURL(incident.videoBlob);
    } catch {}
  }
  const incidentWithUrl = { ...incident, videoUrl };

  // Always store in IndexedDB so media blobs and snapshots are preserved locally
  try {
    const db = await initDB();
    await new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const incidentData = {
        ...incidentWithUrl,
        id: incident.id || generateIncidentId(),
        timestampStr: new Date(incident.timestamp).toLocaleString(),
      };
      const request = store.put(incidentData);
      request.onsuccess = () => resolve(incidentData);
      request.onerror = (e) => reject(e.target.error);
    });
  } catch (err) {
    console.warn('IndexedDB incident save warning:', err);
  }

  // If authenticated, also persist to server SQLite database
  if (localStorage.getItem('sentinel_token')) {
    const serializableIncident = { ...incidentWithUrl };
    delete serializableIncident.videoBlob;
    await apiRequest('/api/incidents', {
      method: 'POST',
      body: JSON.stringify(serializableIncident),
    });
    return serializableIncident;
  }

  return incidentWithUrl;
};

export const getAllIncidents = async () => {
  let serverIncidents = [];
  if (localStorage.getItem('sentinel_token')) {
    try {
      const { incidents } = await apiRequest('/api/incidents');
      serverIncidents = incidents || [];
    } catch (e) {
      console.warn('Server incident fetch error, falling back to local DB:', e);
    }
  }

  try {
    const db = await initDB();
    const localIncidents = await new Promise((resolve) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => resolve([]);
    });

    if (serverIncidents.length > 0) {
      const localMap = new Map(localIncidents.map((i) => [i.id, i]));
      return serverIncidents.map((inc) => {
        const local = localMap.get(inc.id);
        let videoUrl = inc.videoUrl || local?.videoUrl || null;
        if (!videoUrl && local?.videoBlob) {
          try {
            videoUrl = URL.createObjectURL(local.videoBlob);
          } catch {}
        }
        return {
          ...inc,
          image: inc.image || local?.image || null,
          videoUrl,
          videoBlob: local?.videoBlob || null,
          details: inc.details || local?.details || null,
          resolution_image: inc.resolution_image || local?.resolution_image || null,
          resolution_notes: inc.resolution_notes || local?.resolution_notes || null,
        };
      });
    }

    return (localIncidents || []).map((inc) => {
      let videoUrl = inc.videoUrl;
      if (!videoUrl && inc.videoBlob) {
        try {
          videoUrl = URL.createObjectURL(inc.videoBlob);
        } catch {}
      }
      return { ...inc, videoUrl };
    }).sort((a, b) => b.timestamp - a.timestamp);
  } catch (err) {
    console.error('IndexedDB read error:', err);
    return serverIncidents;
  }
};

export const cleanOldIncidents = async (days = 10) => {
  if (localStorage.getItem('sentinel_token')) return;
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    
    const cutoffTime = Date.now() - (days * 24 * 60 * 60 * 1000);
    
    const request = store.openCursor();
    request.onsuccess = (event) => {
      const cursor = event.target.result;
      if (cursor) {
        if (cursor.value.timestamp < cutoffTime) {
          cursor.delete();
        }
        cursor.continue();
      } else {
        resolve();
      }
    };
    request.onerror = (event) => reject(event.target.error);
  });
};
import { apiRequest } from './api';
