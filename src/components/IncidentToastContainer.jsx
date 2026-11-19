import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveEvents } from '../utils/useLiveEvents';
import { soundFX } from '../utils/audioAlerts';

const IncidentToastContainer = () => {
  const [toasts, setToasts] = useState([]);
  const navigate = useNavigate();

  useLiveEvents((payload) => {
    if (payload.event === 'incident:created' && payload.data) {
      const incident = payload.data;
      const id = incident.id || `toast-${Date.now()}`;
      const newToast = {
        id,
        type: incident.type,
        details: incident.details || 'Detected by Sentinel Vision Core',
        timestamp: incident.timestamp || Date.now(),
        image: incident.image,
        confidence: incident.confidence,
      };

      setToasts((prev) => [newToast, ...prev.slice(0, 3)]); // Keep max 4 toasts
    }
  });

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = setTimeout(() => {
      setToasts((prev) => prev.slice(0, prev.length - 1));
    }, 7000);
    return () => clearTimeout(timer);
  }, [toasts]);

  if (toasts.length === 0) return null;

  return (
    <div className="incident-toast-container" aria-live="assertive" role="alert">
      {toasts.map((toast) => {
        const isCritical = toast.type?.includes('fire') || toast.type?.includes('crash') || toast.type?.includes('accident') || toast.type?.includes('kinetic');
        return (
          <div key={toast.id} className={`incident-toast-card ${isCritical ? 'critical' : 'warning'}`}>
            <div className="toast-glow-strip" />
            <div className="toast-header">
              <div className="toast-badge">
                <span className="toast-pulse-dot" />
                <strong>{isCritical ? 'CRITICAL INCIDENT' : 'SAFETY EVENT'}</strong>
              </div>
              <button
                type="button"
                className="toast-close-btn"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss alert"
              >
                ✕
              </button>
            </div>

            <div className="toast-body">
              {toast.image && (
                <div className="toast-thumbnail">
                  <img src={toast.image} alt="Incident preview" />
                </div>
              )}
              <div className="toast-info">
                <h4 className="toast-title">{toast.type?.replace(/_/g, ' ').toUpperCase()}</h4>
                <p className="toast-detail">{toast.details}</p>
                <div className="toast-meta">
                  <span>ID: {String(toast.id).slice(0, 8)}</span>
                  <span>{new Date(toast.timestamp).toLocaleTimeString()}</span>
                </div>
              </div>
            </div>

            <div className="toast-actions">
              <button
                type="button"
                className="toast-action-btn primary"
                onClick={() => {
                  soundFX.playClick();
                  removeToast(toast.id);
                  navigate('/history');
                }}
              >
                Inspect Forensics →
              </button>
              <button
                type="button"
                className="toast-action-btn secondary"
                onClick={() => {
                  soundFX.playClick();
                  removeToast(toast.id);
                  navigate('/aegis');
                }}
              >
                Tactical Matrix
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default IncidentToastContainer;
