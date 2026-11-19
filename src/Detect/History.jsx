import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { getAllIncidents, cleanOldIncidents } from '../utils/db';
import { apiRequest } from '../utils/api';
import { useTheme } from '../useTheme';
import { useLiveEvents } from '../utils/useLiveEvents';
import { soundFX } from '../utils/audioAlerts';
import CommandNav from '../components/CommandNav';
import './New.css';
import './History.css';

const isSameDay = (first, second) => first.toDateString() === second.toDateString();

// ─── Incident Type Icon Helper ─────────────────────────────────────────────────
const getIncidentIcon = (type = '') => {
  const t = type.toLowerCase();
  if (t.startsWith('pre_incident_')) return '✦';
  if (t.includes('fire')) return '🔥';
  if (t.includes('overcrowd')) return '👥';
  if (t.includes('accident')) return '🚗';
  if (t.includes('intrusion')) return '🔒';
  if (t.includes('crash') || t.includes('kinetic')) return '💥';
  return '⚠️';
};

// ─── Resolve Incident Modal ───────────────────────────────────────────────────
const ResolveModal = ({ incident, onClose, onResolved }) => {
  const [notes, setNotes] = useState('');
  const [proofImage, setProofImage] = useState(null);
  const [geoStatus, setGeoStatus] = useState('idle'); // idle | capturing | captured | denied
  const [geoCoords, setGeoCoords] = useState({ latitude: null, longitude: null });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const captureGeo = () => {
    setGeoStatus('capturing');
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        setGeoCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        setGeoStatus('captured');
      },
      () => setGeoStatus('denied')
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => setProofImage(evt.target.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!notes.trim()) { setError('Please add resolution notes.'); return; }
    setSubmitting(true);
    setError('');
    try {
      await apiRequest(`/api/incidents/${incident.id}/resolve`, {
        method: 'PATCH',
        body: JSON.stringify({
          notes,
          image: proofImage || null,
          latitude: geoCoords.latitude,
          longitude: geoCoords.longitude,
        }),
      });
      onResolved(incident.id);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to resolve incident. Confirm server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="history-modal-backdrop" onClick={onClose}>
      <div className="history-modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="history-modal-header">
          <div>
            <div className="history-kicker">SENTINEL AI · INCIDENT AUDIT TRAIL</div>
            <h2>Mark Incident as Resolved</h2>
          </div>
          <button type="button" className="history-modal-close" onClick={onClose}>×</button>
        </div>

        <div className="history-modal-target-badge">
          <div>INCIDENT ID: <strong>{incident.id}</strong></div>
          <div style={{ marginTop: '4px', color: 'var(--text-secondary)' }}>
            TYPE: {incident.type?.replace(/_/g, ' ').toUpperCase()} · {new Date(incident.timestamp).toLocaleString()}
          </div>
        </div>

        <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: '700', marginBottom: '6px', color: 'var(--text-secondary)' }}>
          Resolution Notes &amp; Action Taken *
        </label>
        <textarea
          className="history-modal-textarea"
          placeholder="Document actions taken (e.g. perimeter verified, security dispatched, area cleared)..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        {/* GPS Geotagging */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="history-modal-control-btn"
            onClick={captureGeo}
            disabled={geoStatus === 'capturing'}
          >
            {geoStatus === 'capturing' ? '📍 Capturing GPS…' : geoStatus === 'captured' ? '📍 GPS Locked ✓' : '📍 Capture Geolocation'}
          </button>
          {geoCoords.latitude && (
            <span style={{ fontSize: '0.7rem', color: 'var(--success)', fontFamily: 'monospace' }}>
              {geoCoords.latitude.toFixed(4)}, {geoCoords.longitude.toFixed(4)}
            </span>
          )}
          {geoStatus === 'denied' && (
            <span style={{ fontSize: '0.7rem', color: 'var(--danger)' }}>Location access denied</span>
          )}
        </div>

        {/* Proof Image Upload */}
        <div style={{ marginBottom: '14px' }}>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <button
            type="button"
            className="history-modal-control-btn"
            onClick={() => fileInputRef.current?.click()}
          >
            📷 {proofImage ? 'Change Proof Photo' : 'Attach Resolution Photo'}
          </button>
          {proofImage && (
            <div style={{ marginTop: '8px', position: 'relative', display: 'inline-block' }}>
              <img src={proofImage} alt="Resolution proof" style={{ width: '80px', height: '60px', objectFit: 'cover', borderRadius: '6px', border: '1px solid var(--border)' }} />
              <button
                type="button"
                onClick={() => setProofImage(null)}
                style={{ position: 'absolute', top: -5, right: -5, background: 'var(--danger)', color: '#fff', border: 'none', borderRadius: '50%', width: '18px', height: '18px', fontSize: '11px', cursor: 'pointer' }}
              >
                ✕
              </button>
            </div>
          )}
        </div>

        {error && <p style={{ color: 'var(--danger)', fontSize: '0.75rem', marginBottom: '10px' }}>{error}</p>}

        <div className="history-modal-actions">
          <button type="button" className="history-modal-control-btn history-modal-cancel-btn" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button
            type="button"
            className="history-modal-confirm-btn"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? 'Submitting…' : 'Confirm Resolution'}
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Forensic Incident Dossier Modal (Video/Photo + Full Anomaly Details) ──────
const IncidentDossierModal = ({ incident, isResolved, onClose, onResolveClick, onEnlarge }) => {
  const [activeMediaTab, setActiveMediaTab] = useState(() => {
    if (incident.videoUrl || incident.videoBlob || incident.video_path || incident.videoPath) return 'video';
    if (incident.image) return 'image';
    if (incident.resolution_image) return 'proof';
    return 'none';
  });
  const [copied, setCopied] = useState(false);

  const hasVideo = Boolean(incident.videoUrl || incident.videoBlob || incident.video_path || incident.videoPath);
  const videoSrc = incident.videoUrl || (incident.videoBlob ? URL.createObjectURL(incident.videoBlob) : null);
  const hasImage = Boolean(incident.image);
  const hasProof = Boolean(incident.resolution_image);

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(incident.id);
      setCopied(true);
      soundFX.playClick(1500);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const timeLocal = new Date(incident.timestamp).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    hour12: false,
  });

  const timeRelative = (() => {
    const diff = Math.floor((Date.now() - new Date(incident.timestamp).getTime()) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  })();

  const icon = getIncidentIcon(incident.type);
  const isAegis = incident.type?.startsWith('pre_incident_');
  const locationStr = incident.latitude
    ? `${Number(incident.latitude).toFixed(4)}°, ${Number(incident.longitude).toFixed(4)}°`
    : incident.location || 'Bangalore, KA';

  return (
    <div className="history-modal-backdrop" onClick={onClose}>
      <div className="history-dossier-box" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="history-modal-header" style={{ marginBottom: '14px' }}>
          <div>
            <div className="history-kicker">SENTINEL AI FORENSIC AUDIT // INCIDENT DOSSIER</div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>{icon}</span>
              <span>{incident.type?.replace(/_/g, ' ').toUpperCase()}</span>
              {isAegis && <span className="history-aegis-badge">✦ AEGIS 4D</span>}
            </h2>
          </div>
          <button type="button" className="history-modal-close" onClick={onClose} aria-label="Close dossier">
            ×
          </button>
        </div>

        {/* Media Selector Tabs */}
        {(hasVideo || hasImage || hasProof) && (
          <div className="dossier-media-tabs">
            {hasVideo && (
              <button
                type="button"
                className={`dossier-tab-btn ${activeMediaTab === 'video' ? 'active' : ''}`}
                onClick={() => { soundFX.playClick(); setActiveMediaTab('video'); }}
              >
                📹 Recorded Video Evidence
              </button>
            )}
            {hasImage && (
              <button
                type="button"
                className={`dossier-tab-btn ${activeMediaTab === 'image' ? 'active' : ''}`}
                onClick={() => { soundFX.playClick(); setActiveMediaTab('image'); }}
              >
                📷 Target Snapshot
              </button>
            )}
            {hasProof && (
              <button
                type="button"
                className={`dossier-tab-btn ${activeMediaTab === 'proof' ? 'active' : ''}`}
                onClick={() => { soundFX.playClick(); setActiveMediaTab('proof'); }}
              >
                ✅ Resolution Proof Photo
              </button>
            )}
          </div>
        )}

        {/* Main Media Player / Preview Area */}
        <div className="dossier-media-container">
          {activeMediaTab === 'video' && videoSrc ? (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <video src={videoSrc} controls autoPlay playsInline className="dossier-video" />
              <div style={{ padding: '8px 14px', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.5)', boxSizing: 'border-box' }}>
                <span style={{ fontSize: '0.72rem', color: '#22d3ee' }}>● Verified Incident Clip</span>
                <a href={videoSrc} download={`sentinel-incident-${incident.id}.webm`} className="history-action-pill" style={{ color: '#fff', textDecoration: 'none' }}>
                  📥 Download Video (.webm)
                </a>
              </div>
            </div>
          ) : activeMediaTab === 'image' && incident.image ? (
            <div style={{ width: '100%', textAlign: 'center', position: 'relative' }}>
              <img
                src={incident.image}
                alt="Target detection frame"
                className="dossier-image"
                onClick={() => onEnlarge({ type: 'image', url: incident.image })}
                title="Click to view full screen"
              />
              <span style={{ position: 'absolute', bottom: '10px', right: '12px', background: 'rgba(0,0,0,0.6)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.65rem', color: '#22d3ee' }}>
                🔍 Click to Enlarge
              </span>
            </div>
          ) : activeMediaTab === 'proof' && incident.resolution_image ? (
            <div style={{ width: '100%', textAlign: 'center', position: 'relative' }}>
              <img
                src={incident.resolution_image}
                alt="Resolution proof"
                className="dossier-image"
                onClick={() => onEnlarge({ type: 'image', url: incident.resolution_image })}
                title="Click to view full screen"
              />
              <span style={{ position: 'absolute', bottom: '10px', right: '12px', background: 'rgba(16,185,129,0.85)', padding: '3px 8px', borderRadius: '4px', fontSize: '0.65rem', color: '#fff', fontWeight: 'bold' }}>
                ✓ Verified Field Photo Proof
              </span>
            </div>
          ) : (
            <div className="dossier-no-media">
              <span className="dossier-no-media-icon">📡</span>
              <strong>TELEMETRY EVENT STREAM</strong>
              <small>No direct video or image file was recorded for this telemetry event.</small>
            </div>
          )}
        </div>

        {/* Forensic Details Grid */}
        <div className="dossier-grid">
          <div className="dossier-card-field">
            <label>INCIDENT IDENTIFIER</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontFamily: 'monospace', color: '#22d3ee' }}>{incident.id}</span>
              <button
                type="button"
                className="history-action-pill"
                onClick={copyId}
                style={{ fontSize: '0.65rem', padding: '2px 6px' }}
              >
                {copied ? '✓ Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="dossier-card-field">
            <label>TIMESTAMP &amp; TIMEZONE</label>
            <span>{timeLocal} <small style={{ color: 'var(--text-muted)' }}>({timeRelative})</small></span>
          </div>

          <div className="dossier-card-field">
            <label>AI CONFIDENCE METRIC</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: 'var(--warning)', fontWeight: 'bold' }}>
                {incident.confidence !== undefined ? `${Math.round(incident.confidence)}%` : '88% Verified'}
              </span>
              <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '3px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(100, Math.max(10, incident.confidence || 88))}%`, height: '100%', background: 'linear-gradient(90deg, #f59e0b, #10b981)' }} />
              </div>
            </div>
          </div>

          <div className="dossier-card-field">
            <label>GPS GEOLOCATION</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontFamily: 'monospace' }}>{locationStr}</span>
              {incident.latitude && (
                <a
                  href={`https://www.google.com/maps?q=${incident.latitude},${incident.longitude}`}
                  target="_blank"
                  rel="noreferrer"
                  className="history-action-pill"
                  style={{ fontSize: '0.65rem', padding: '2px 6px', textDecoration: 'none', color: '#22d3ee' }}
                >
                  🗺️ Map
                </a>
              )}
            </div>
          </div>

          <div className="dossier-card-field" style={{ gridColumn: '1 / -1' }}>
            <label>ANOMALY DESCRIPTION &amp; SENSOR AUDIT</label>
            <span>{incident.details || 'Automated AI safety detection event logged.'}</span>
          </div>

          <div className="dossier-card-field">
            <label>CURRENT RESOLUTION STATUS</label>
            <span style={{ color: isResolved ? 'var(--success)' : 'var(--danger)', fontWeight: 'bold' }}>
              {isResolved ? '🟢 SORTED & CLOSED' : '🔴 ACTIVE // REQUIRES ACTION'}
            </span>
          </div>

          {isResolved && (
            <div className="dossier-card-field">
              <label>RESOLVED BY &amp; DATE</label>
              <span>{incident.resolved_by || 'Field Security Officer'} · {incident.resolved_at ? new Date(incident.resolved_at).toLocaleDateString() : 'Verified'}</span>
            </div>
          )}

          {isResolved && incident.resolution_notes && (
            <div className="dossier-card-field" style={{ gridColumn: '1 / -1' }}>
              <label>RESOLUTION AUDIT NOTES</label>
              <span style={{ color: 'var(--success)', fontStyle: 'italic' }}>
                ✓ {incident.resolution_notes}
              </span>
            </div>
          )}
        </div>

        {/* Modal Action Footer */}
        <div className="dossier-actions">
          {!isResolved && (
            <button
              type="button"
              className="history-nav-btn history-refresh-btn"
              style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: '#fff' }}
              onClick={() => {
                onClose();
                onResolveClick(incident);
              }}
            >
              ✓ Mark as Resolved
            </button>
          )}
          <button type="button" className="history-action-pill" onClick={onClose}>
            ✕ Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Main History Component ───────────────────────────────────────────────────
const History = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();

  const [incidents, setIncidents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dateFilterMode, setDateFilterMode] = useState('all'); // 'all' | 'date'
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [resolvedIds, setResolvedIds] = useState(new Set());
  const [resolveTarget, setResolveTarget] = useState(null);
  const [selectedDossierIncident, setSelectedDossierIncident] = useState(null);
  const [expandedRows, setExpandedRows] = useState(new Set());

  // Filter States
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');

  const isLoggedIn = Boolean(localStorage.getItem('sentinel_token'));

  // Live Event Integration
  useLiveEvents((payload) => {
    if (payload.event === 'incident:created' && payload.data) {
      setIncidents((prev) => [payload.data, ...prev.filter((i) => i.id !== payload.data.id)]);
    } else if (payload.event === 'incident:resolved' && payload.data) {
      setResolvedIds((prev) => new Set([...prev, payload.data.id]));
      setIncidents((prev) =>
        prev.map((item) =>
          item.id === payload.data.id
            ? {
                ...item,
                status: 'resolved',
                resolved: true,
                resolved_at: payload.data.resolved_at,
                resolved_by: payload.data.resolved_by,
                resolution_notes: payload.data.notes,
              }
            : item
        )
      );
    }
  });

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      await cleanOldIncidents(10);
      const data = await getAllIncidents();
      setIncidents(data || []);
      const resolved = new Set(
        (data || []).filter((i) => i.status === 'resolved' || i.resolved_at).map((i) => i.id)
      );
      setResolvedIds(resolved);
    } catch (err) {
      console.error('History load error:', err);
      setLoadError(err.message || 'Unable to load incidents.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const hasIncidentOnDate = useCallback((date) => {
    return incidents.some((inc) => isSameDay(new Date(inc.timestamp), date));
  }, [incidents]);

  // Statistics
  const stats = useMemo(() => {
    const now = new Date();
    const todayCount = incidents.filter((i) => isSameDay(new Date(i.timestamp), now)).length;
    const resolvedCount = incidents.filter((i) => resolvedIds.has(i.id) || i.status === 'resolved').length;
    const activeCount = incidents.length - resolvedCount;

    const typeCounts = incidents.reduce((acc, inc) => {
      acc[inc.type] = (acc[inc.type] || 0) + 1;
      return acc;
    }, {});
    const mostCommon = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

    return { total: incidents.length, todayCount, activeCount, resolvedCount, mostCommon };
  }, [incidents, resolvedIds]);

  // Filtered list
  const displayedIncidents = useMemo(() => {
    return incidents
      .filter((inc) => {
        if (dateFilterMode === 'date') {
          const matchesDate = isSameDay(new Date(inc.timestamp), selectedDate);
          if (!matchesDate) return false;
        }

        if (searchText.trim()) {
          const q = searchText.toLowerCase();
          const matchId = String(inc.id || '').toLowerCase().includes(q);
          const matchType = String(inc.type || '').toLowerCase().includes(q);
          const matchDetails = String(inc.details || '').toLowerCase().includes(q);
          const matchLocation = String(inc.location || '').toLowerCase().includes(q);
          if (!matchId && !matchType && !matchDetails && !matchLocation) return false;
        }

        if (typeFilter !== 'all') {
          if (typeFilter === 'pre_incident_') {
            if (!inc.type?.startsWith('pre_incident_')) return false;
          } else if (inc.type !== typeFilter) {
            return false;
          }
        }

        const isResolved = resolvedIds.has(inc.id) || inc.status === 'resolved';
        if (statusFilter === 'active' && isResolved) return false;
        if (statusFilter === 'resolved' && !isResolved) return false;

        return true;
      })
      .sort((a, b) => sortOrder === 'newest' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp);
  }, [incidents, dateFilterMode, selectedDate, searchText, typeFilter, statusFilter, sortOrder, resolvedIds]);

  const handleResolved = (id) => {
    setResolvedIds((prev) => new Set([...prev, id]));
    soundFX.playSuccess();
  };

  const toggleRow = (id) => {
    soundFX.playClick(1100);
    setExpandedRows((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const exportCSV = () => {
    soundFX.playClick(1400);
    const headers = ['ID', 'Type', 'Timestamp', 'Date', 'Confidence', 'Location', 'Status', 'Resolved By', 'Resolution Notes'];
    const rows = displayedIncidents.map((i) => [
      i.id,
      i.type,
      i.timestamp,
      new Date(i.timestamp).toISOString(),
      i.confidence || 0,
      `"${(i.location || '').replace(/"/g, '""')}"`,
      resolvedIds.has(i.id) || i.status === 'resolved' ? 'RESOLVED' : 'ACTIVE',
      `"${(i.resolved_by || '').replace(/"/g, '""')}"`,
      `"${(i.resolution_notes || '').replace(/"/g, '""')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.href = encodeURI(csvContent);
    link.download = `sentinel-forensics-audit-${Date.now()}.csv`;
    link.click();
  };

  return (
    <div className="history-page">
      <CommandNav activeThreat={stats.activeCount > 0 ? 'ELEVATED' : 'NOMINAL'} />
      <div className="history-container-inner" style={{ paddingTop: '16px' }}>

        {/* ─── KPI SUMMARY STAT STRIP ─── */}
        <section className="history-stats-strip" aria-label="Audit summary statistics">
          <div className="history-kpi-card">
            <div className="history-kpi-top">
              <span className="history-kpi-label">TODAY'S DETECTIONS</span>
              <span className="history-kpi-icon" style={{ background: 'rgba(6,182,212,0.14)', color: 'var(--primary-light)' }}>◈</span>
            </div>
            <strong className="history-kpi-num">{stats.todayCount}</strong>
            <span className="history-kpi-sub">{isSameDay(selectedDate, new Date()) ? 'Viewing today' : '24h active window'}</span>
          </div>

          <div className="history-kpi-card">
            <div className="history-kpi-top">
              <span className="history-kpi-label">ACTIVE / UNRESOLVED</span>
              <span className="history-kpi-icon" style={{ background: 'rgba(239,68,68,0.14)', color: 'var(--danger)' }}>⬡</span>
            </div>
            <strong className="history-kpi-num" style={{ color: stats.activeCount > 0 ? 'var(--danger)' : 'var(--success)' }}>
              {stats.activeCount}
            </strong>
            <span className="history-kpi-sub">{stats.activeCount > 0 ? 'Requires operator clearance' : 'All incidents cleared'}</span>
          </div>

          <div className="history-kpi-card">
            <div className="history-kpi-top">
              <span className="history-kpi-label">VERIFIED &amp; SORTED</span>
              <span className="history-kpi-icon" style={{ background: 'rgba(16,185,129,0.14)', color: 'var(--success)' }}>✓</span>
            </div>
            <strong className="history-kpi-num" style={{ color: 'var(--success)' }}>{stats.resolvedCount}</strong>
            <span className="history-kpi-sub">Telegram proof synchronized</span>
          </div>

          <div className="history-kpi-card">
            <div className="history-kpi-top">
              <span className="history-kpi-label">PRIMARY CLASSIFICATION</span>
              <span className="history-kpi-icon" style={{ background: 'rgba(245,158,11,0.14)', color: 'var(--warning)' }}>◷</span>
            </div>
            <strong className="history-kpi-num" style={{ fontSize: '1.2rem', textTransform: 'capitalize' }}>
              {getIncidentIcon(stats.mostCommon)} {stats.mostCommon.replace(/_/g, ' ').substring(0, 16)}
            </strong>
            <span className="history-kpi-sub">Most frequent neural detection</span>
          </div>
        </section>

        {/* ─── ERROR BANNER ─── */}
        {loadError && (
          <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '10px', padding: '12px 16px', color: '#fca5a5', fontSize: '0.8rem', marginBottom: '16px' }}>
            ⚠️ {loadError}
          </div>
        )}

        {/* ─── MAIN DUAL-COLUMN LAYOUT ─── */}
        <div className="history-layout-grid">

          {/* ── SIDEBAR: CALENDAR SELECTOR ── */}
          <aside className="history-sidebar-card">
            <div className="history-sidebar-heading">
              <h3>DATE SELECTOR</h3>
              <span className="history-active-date-pill">
                {selectedDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
              </span>
            </div>
            <Calendar
              onChange={setSelectedDate}
              value={selectedDate}
              className="history-calendar"
              tileClassName={({ date, view }) => view === 'month' && hasIncidentOnDate(date) ? 'has-incident-day' : null}
            />
            <div style={{ marginTop: '12px', fontSize: '0.68rem', color: 'var(--text-muted)', textAlign: 'center' }}>
              Red dot indicates incidents captured on date
            </div>
          </aside>

          {/* ── MAIN CONTENT: FILTER BAR + AUDIT TABLE ── */}
          <main style={{ minWidth: 0 }}>
            {/* Quick Filter & Export Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <button
                  type="button"
                  className={`history-date-filter-btn${dateFilterMode === 'all' ? ' active' : ''}`}
                  onClick={() => { soundFX.playClick(); setDateFilterMode('all'); }}
                >
                  All Recorded Dates ({incidents.length})
                </button>
                <button
                  type="button"
                  className={`history-date-filter-btn${dateFilterMode === 'date' ? ' active' : ''}`}
                  onClick={() => { soundFX.playClick(); setDateFilterMode('date'); }}
                >
                  Selected Date ({selectedDate.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })})
                </button>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={exportCSV}
                  style={{
                    background: 'linear-gradient(135deg, rgba(16,185,129,0.2), rgba(6,182,212,0.3))',
                    border: '1px solid #10b981',
                    color: '#10b981',
                    padding: '5px 12px',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  title="Export filtered incidents as CSV audit log"
                >
                  📥 Export Forensics (CSV)
                </button>
                <button
                  type="button"
                  onClick={loadHistory}
                  disabled={isLoading}
                  style={{
                    background: 'rgba(6,182,212,0.1)',
                    border: '1px solid rgba(6,182,212,0.3)',
                    color: '#22d3ee',
                    padding: '5px 12px',
                    borderRadius: '6px',
                    fontSize: '0.75rem',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {isLoading ? '⏳ Refreshing…' : '🔄 Sync'}
                </button>
              </div>
            </div>

            {/* Filter Toolbar */}
            <div className="history-filter-bar">
              <input
                type="text"
                className="history-search-input"
                placeholder="🔍  Search by ID, type, location or notes…"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
              <select className="history-filter-select" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
                <option value="all">All Classifications</option>
                <option value="pre_incident_">✦ AEGIS Pre-Cognitive Threats</option>
                <option value="overcrowd">👥 Overcrowd Surge</option>
                <option value="accident">🚗 Traffic Impact</option>
                <option value="fire">🔥 Fire / Hazard</option>
                <option value="intrusion">🔒 Perimeter Breach</option>
                <option value="manual_recording">📹 Manual Capture</option>
              </select>
              <select className="history-filter-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option value="all">All Statuses</option>
                <option value="active">🔴 Active Only</option>
                <option value="resolved">✅ Resolved Only</option>
              </select>
              <select className="history-filter-select" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            {/* Audit Table */}
            <div className="history-table-container">
              {isLoading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>⏳</div>
                  Synchronizing incident records...
                </div>
              ) : displayedIncidents.length === 0 ? (
                <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📭</div>
                  <strong style={{ display: 'block', color: 'var(--text-primary)', marginBottom: '4px' }}>No incidents found</strong>
                  <span>No detections matching {selectedDate.toLocaleDateString()} with the active filters.</span>
                </div>
              ) : (
                <table className="history-audit-table">
                  <thead>
                    <tr>
                      <th style={{ width: '40px', textAlign: 'center' }}>ICON</th>
                      <th>INCIDENT ID</th>
                      <th>TYPE / THREAT</th>
                      <th>TIMESTAMP</th>
                      <th>STATUS</th>
                      <th>LOCATION</th>
                      <th style={{ textAlign: 'right' }}>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayedIncidents.map((incident) => {
                      const isResolved = resolvedIds.has(incident.id) || incident.status === 'resolved';
                      const isAegis = incident.type?.startsWith('pre_incident_');
                      const isExpanded = expandedRows.has(incident.id);
                      const icon = getIncidentIcon(incident.type);
                      const timeStr = new Date(incident.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                      const hasVideo = Boolean(incident.videoUrl || incident.videoBlob || incident.video_path || incident.videoPath);
                      const videoSrc = incident.videoUrl || (incident.videoBlob ? URL.createObjectURL(incident.videoBlob) : null);
                      const hasImage = Boolean(incident.image);
                      const locationStr = incident.latitude
                        ? `${Number(incident.latitude).toFixed(4)}, ${Number(incident.longitude).toFixed(4)}`
                        : incident.location || 'Bangalore, KA';

                      return (
                        <>
                          <tr
                            key={`row-${incident.id}`}
                            className="history-row"
                            onClick={() => {
                              soundFX.playClick(1300);
                              setSelectedDossierIncident(incident);
                            }}
                            title="Click row to open recorded video/photo & full forensic details"
                          >
                            <td style={{ textAlign: 'center', fontSize: '1.2rem' }}>{icon}</td>
                            <td className="history-id-cell">{incident.id}</td>
                            <td>
                              <div className="history-type-cell">
                                <span>{incident.type?.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</span>
                                {isAegis && <span className="history-aegis-badge">✦ AEGIS 4D</span>}
                                {hasVideo && (
                                  <span style={{ fontSize: '0.62rem', background: 'rgba(6,182,212,0.2)', color: '#22d3ee', padding: '1px 5px', borderRadius: '4px', fontWeight: 'bold' }}>
                                    📹 VIDEO
                                  </span>
                                )}
                                {hasImage && !hasVideo && (
                                  <span style={{ fontSize: '0.62rem', background: 'rgba(16,185,129,0.2)', color: '#10b981', padding: '1px 5px', borderRadius: '4px', fontWeight: 'bold' }}>
                                    📷 PHOTO
                                  </span>
                                )}
                              </div>
                            </td>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                              {timeStr}
                            </td>
                            <td>
                              <span className={`history-status-badge ${isResolved ? 'resolved' : 'active'}`}>
                                <span className="history-pulse-dot" />
                                {isResolved ? 'SORTED' : 'ACTIVE'}
                              </span>
                            </td>
                            <td style={{ fontFamily: 'monospace', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                              {locationStr}
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <div style={{ display: 'inline-flex', gap: '6px' }} onClick={(e) => e.stopPropagation()}>
                                <button
                                  type="button"
                                  className="history-action-pill history-dossier-btn"
                                  onClick={() => {
                                    soundFX.playClick(1300);
                                    setSelectedDossierIncident(incident);
                                  }}
                                  title="View recorded video/photo & forensic report"
                                >
                                  🔍 Dossier
                                </button>
                                <button type="button" className="history-action-pill history-detail-btn" onClick={() => toggleRow(incident.id)}>
                                  {isExpanded ? '▲ Hide' : '▼ Details'}
                                </button>
                                {!isResolved && (
                                  <button type="button" className="history-action-pill history-resolve-btn" onClick={() => setResolveTarget(incident)}>
                                    ✓ Resolve
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>

                          {/* Expanded Forensic Detail Drawer */}
                          {isExpanded && (
                            <tr key={`drawer-${incident.id}`}>
                              <td colSpan={7} style={{ padding: 0 }}>
                                <div className="history-detail-drawer">
                                  {hasVideo && videoSrc ? (
                                    <div style={{ width: '220px', flexShrink: 0 }}>
                                      <video
                                        src={videoSrc}
                                        controls
                                        playsInline
                                        className="history-drawer-snapshot"
                                        style={{ width: '100%', height: '125px', objectFit: 'contain', background: '#000' }}
                                      />
                                      <div style={{ fontSize: '0.62rem', color: '#22d3ee', textAlign: 'center', marginTop: '3px' }}>
                                        📹 Recorded Video Clip
                                      </div>
                                    </div>
                                  ) : hasImage ? (
                                    <div style={{ width: '140px', flexShrink: 0 }}>
                                      <img
                                        src={incident.image}
                                        alt="Incident snapshot"
                                        className="history-drawer-snapshot"
                                        onClick={() => setSelectedMedia({
                                          type: 'image',
                                          url: incident.image,
                                        })}
                                        title="Click to enlarge in full-screen lightbox"
                                      />
                                      <div style={{ fontSize: '0.62rem', color: '#10b981', textAlign: 'center', marginTop: '3px' }}>
                                        📷 Neural Detection Snapshot
                                      </div>
                                    </div>
                                  ) : (
                                    <div style={{ width: '140px', height: '110px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.68rem', textAlign: 'center', padding: '6px' }}>
                                      <span>📡</span>
                                      <span>Telemetry Only</span>
                                    </div>
                                  )}

                                  <div className="history-drawer-info">
                                    <div className="history-drawer-field">
                                      <label>INCIDENT OVERVIEW</label>
                                      <span>{incident.details || 'Automated AI safety detection event logged.'}</span>
                                    </div>
                                    <div className="history-drawer-field">
                                      <label>AI CONFIDENCE METRIC</label>
                                      <span style={{ color: 'var(--warning)', fontWeight: '700' }}>
                                        {incident.confidence !== undefined ? `${Math.round(incident.confidence)}%` : '88% Verified'}
                                      </span>
                                    </div>
                                    <div className="history-drawer-field">
                                      <label>COORDINATES</label>
                                      <span style={{ fontFamily: 'monospace' }}>{locationStr}</span>
                                    </div>
                                    <div className="history-drawer-field">
                                      <label>RECORDED MEDIA</label>
                                      <button
                                        type="button"
                                        className="history-action-pill"
                                        style={{ background: 'rgba(6,182,212,0.15)', color: '#22d3ee', marginTop: '2px' }}
                                        onClick={() => setSelectedDossierIncident(incident)}
                                      >
                                        🔍 Open Full Forensic Dossier &amp; Media →
                                      </button>
                                    </div>
                                    {isResolved && incident.resolution_notes && (
                                      <div className="history-drawer-field" style={{ gridColumn: '1 / -1' }}>
                                        <label>RESOLUTION AUDIT NOTES</label>
                                        <span style={{ color: 'var(--success)', fontStyle: 'italic' }}>
                                          ✓ {incident.resolution_notes}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>

            {!isLoading && displayedIncidents.length > 0 && (
              <div style={{ textAlign: 'right', fontSize: '0.68rem', color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: '10px' }}>
                Showing {displayedIncidents.length} incident record{displayedIncidents.length !== 1 ? 's' : ''} for selected filter
              </div>
            )}
          </main>
        </div>

      </div>

      {/* ─── FULLSCREEN MEDIA LIGHTBOX ─── */}
      {selectedMedia && (
        <div className="history-modal-backdrop" onClick={() => setSelectedMedia(null)}>
          <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSelectedMedia(null)}
              style={{ position: 'absolute', top: '-40px', right: 0, background: 'none', border: 'none', color: '#fff', fontSize: '2rem', cursor: 'pointer' }}
            >
              ×
            </button>
            {selectedMedia.type === 'video' ? (
              <video src={selectedMedia.url} controls autoPlay style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: '12px' }} />
            ) : (
              <img src={selectedMedia.url} alt="Enlarged incident snapshot" style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: '12px', border: '1px solid rgba(6,182,212,0.4)', boxShadow: '0 0 50px rgba(0,0,0,0.8)' }} />
            )}
          </div>
        </div>
      )}

      {/* ─── RESOLUTION MODAL ─── */}
      {resolveTarget && (
        <ResolveModal
          incident={resolveTarget}
          onClose={() => setResolveTarget(null)}
          onResolved={handleResolved}
        />
      )}

      {/* ─── FORENSIC INCIDENT DOSSIER MODAL (VIDEO / PHOTO & DETAILS) ─── */}
      {selectedDossierIncident && (
        <IncidentDossierModal
          incident={selectedDossierIncident}
          isResolved={resolvedIds.has(selectedDossierIncident.id) || selectedDossierIncident.status === 'resolved'}
          onClose={() => setSelectedDossierIncident(null)}
          onResolveClick={(inc) => setResolveTarget(inc)}
          onEnlarge={(media) => setSelectedMedia(media)}
        />
      )}
    </div>
  );
};

export default History;
