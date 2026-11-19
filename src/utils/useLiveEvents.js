import { useState, useEffect, useRef, useCallback } from 'react';
import { eventsUrl } from './api';
import { soundFX } from './audioAlerts';

// Global singleton event listeners list
const listeners = new Set();
let socketInstance = null;
let reconnectTimer = null;
let lastThreatLevel = 'NOMINAL';

const notifyListeners = (payload) => {
  listeners.forEach((listener) => {
    try {
      listener(payload);
    } catch (err) {
      console.error('Error notifying event listener:', err);
    }
  });
};

const connectWebSocket = () => {
  const token = localStorage.getItem('sentinel_token');
  if (!token || typeof window === 'undefined') return;

  if (socketInstance && (socketInstance.readyState === WebSocket.OPEN || socketInstance.readyState === WebSocket.CONNECTING)) {
    return;
  }

  try {
    const url = eventsUrl();
    const ws = new WebSocket(url);
    socketInstance = ws;

    ws.onopen = () => {
      notifyListeners({ type: 'STATUS', status: 'connected' });
    };

    ws.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed.event === 'incident:created') {
          soundFX.playAlert('danger');
        } else if (parsed.event === 'incident:resolved') {
          soundFX.playSuccess();
        }
        notifyListeners({ type: 'EVENT', event: parsed.event, data: parsed.data, timestamp: parsed.timestamp });
      } catch (e) {
        console.error('Failed to parse websocket event:', e);
      }
    };

    ws.onclose = () => {
      socketInstance = null;
      notifyListeners({ type: 'STATUS', status: 'disconnected' });
      // Attempt reconnect if still authenticated
      if (localStorage.getItem('sentinel_token')) {
        clearTimeout(reconnectTimer);
        reconnectTimer = setTimeout(connectWebSocket, 4000);
      }
    };

    ws.onerror = () => {
      try { ws.close(); } catch {}
    };
  } catch (err) {
    console.warn('WebSocket connection not initialized:', err.message);
  }
};

export const useLiveEvents = (onEventCallback) => {
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [latestEvent, setLatestEvent] = useState(null);
  const [threatLevel, setThreatLevel] = useState(lastThreatLevel);
  const callbackRef = useRef(onEventCallback);

  useEffect(() => {
    callbackRef.current = onEventCallback;
  }, [onEventCallback]);

  useEffect(() => {
    connectWebSocket();

    const handler = (payload) => {
      if (payload.type === 'STATUS') {
        setConnectionStatus(payload.status);
      } else if (payload.type === 'EVENT') {
        setLatestEvent(payload);
        callbackRef.current?.(payload);
      }
    };

    listeners.add(handler);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  const updateThreatLevel = useCallback((level) => {
    lastThreatLevel = level;
    setThreatLevel(level);
  }, []);

  return {
    connectionStatus,
    latestEvent,
    threatLevel,
    updateThreatLevel,
    isConnected: connectionStatus === 'connected',
  };
};

export const broadcastLocalEvent = (eventName, data) => {
  notifyListeners({ type: 'EVENT', event: eventName, data, timestamp: Date.now() });
};
