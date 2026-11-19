import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllIncidents } from '../utils/db';
import { apiRequest } from '../utils/api';
import { useLiveEvents } from '../utils/useLiveEvents';
import { soundFX } from '../utils/audioAlerts';
import CommandNav from '../components/CommandNav';
import ActivitySparkline from '../components/ActivitySparkline';
import './New.css';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [incidents, setIncidents] = useState([]);
  const [users, setUsers] = useState([]);
  const [newUser, setNewUser] = useState({ email: '', password: '', role: 'operator' });
  const [userError, setUserError] = useState('');
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [credentialMessage, setCredentialMessage] = useState('');
  const [cameras, setCameras] = useState([]);
  const [cameraError, setCameraError] = useState('');
  const [newCamera, setNewCamera] = useState({ name: '', streamUrl: '', location: '', description: '', sourceType: 'publisher' });
  const session = JSON.parse(localStorage.getItem('sentinel_session') || '{}');
  const sessionRole = session.role;

  // Real-Time Event Integration
  useLiveEvents((payload) => {
    if (payload.event === 'incident:created' && payload.data) {
      setIncidents((prev) => {
        const exists = prev.some((i) => i.id === payload.data.id);
        return exists ? prev : [payload.data, ...prev];
      });
    } else if (payload.event === 'incident:resolved' && payload.data) {
      setIncidents((prev) =>
        prev.map((item) =>
          item.id === payload.data.id
            ? { ...item, resolved: true, status: 'resolved', resolved_at: payload.data.resolved_at, resolved_by: payload.data.resolved_by }
            : item
        )
      );
    }
  });

  useEffect(() => {
    getAllIncidents()
      .then((data) => setIncidents(data || []))
      .catch((e) => console.error('Dashboard incidents error:', e));

    if (sessionRole === 'admin') {
      apiRequest('/api/users')
        .then(({ users: u }) => setUsers(u || []))
        .catch((e) => setUserError(e.message));
    }
    apiRequest('/api/cameras')
      .then(({ cameras: c }) => setCameras(c || []))
      .catch((e) => setCameraError(e.message));
  }, [sessionRole]);

  const createUser = async (e) => {
    e.preventDefault();
    setUserError(''); setCreatedCredentials(null); setCredentialMessage('');
    try {
      const { id, email, role } = await apiRequest('/api/users', { method: 'POST', body: JSON.stringify(newUser) });
      setUsers((c) => [{ id, email, role, active: 1 }, ...c]);
      setCreatedCredentials({ email, password: newUser.password });
      setNewUser({ email: '', password: '', role: 'operator' });
      soundFX.playSuccess();
    } catch (err) { setUserError(err.message); }
  };

  const copyCreatedPassword = async () => {
    try {
      await navigator.clipboard.writeText(createdCredentials.password);
      setCredentialMessage('Password copied.');
      soundFX.playClick();
    } catch { setCredentialMessage('Select and copy the password manually.'); }
  };

  const registerCamera = async (e) => {
    e.preventDefault(); setCameraError('');
    try {
      const { camera } = await apiRequest('/api/cameras', { method: 'POST', body: JSON.stringify(newCamera) });
      setCameras((c) => [camera, ...c]);
      setNewCamera({ name: '', streamUrl: '', location: '', description: '', sourceType: 'publisher' });
      soundFX.playSuccess();
    } catch (err) { setCameraError(err.message); }
  };

  const removeCamera = async (camera) => {
    if (!window.confirm(`Remove "${camera.name}" from registry?`)) return;
    try {
      await apiRequest(`/api/cameras/${camera.id}`, { method: 'DELETE' });
      setCameras((c) => c.filter((item) => item.id !== camera.id));
      soundFX.playClick();
    } catch (err) { setCameraError(err.message); }
  };

  const incidentTypes = useMemo(() => [...new Set(incidents.map((i) => i.type))], [incidents]);
  const resolvedCount = useMemo(() => incidents.filter((i) => i.resolved || i.status === 'resolved').length, [incidents]);
  const activeCount = useMemo(() => incidents.length - resolvedCount, [incidents, resolvedCount]);

  // Dynamic DEFCON calculation
  const currentThreat = useMemo(() => {
    const hasCritical = incidents.some((i) => !i.resolved && i.status !== 'resolved' && (i.type?.includes('fire') || i.type?.includes('crash') || i.type?.includes('accident')));
    if (hasCritical) return 'CRITICAL';
    if (activeCount > 0) return 'ELEVATED';
    return 'NOMINAL';
  }, [incidents, activeCount]);

  return (
    <div className="safety-monitoring-container dashboard-page">
      {/* ── UNIFIED COMMAND NAVIGATION ── */}
      <CommandNav activeThreat={currentThreat} />

      <div className="monitoring-wrapper" style={{ paddingTop: '20px' }}>
        {/* ── HERO STRIP ── */}
        <section className="hero-strip">
          <div>
            <p className="hero-eyebrow"><span className="live-pulse" /> COMMAND OVERVIEW · REAL-TIME TELEMETRY</p>
            <h2>See everything. <span>Respond faster.</span></h2>
            <p className="hero-copy">Operational safety intelligence matrix with TensorFlow object detection, AEGIS 4D kinetic predictions, and multi-camera stream processing.</p>
          </div>
          <div className="hero-status dash-hero-status">
            <strong>{currentThreat}</strong>
            <span>DEFCON Level</span>
            <i />
            <small className="dash-uptime">System operational</small>
          </div>
        </section>

        {/* ── INTERACTIVE 12-HOUR SPARKLINE FLOW ── */}
        <ActivitySparkline incidents={incidents} />

        {/* ── KPI STAT CARDS ── */}
        <section className="command-summary" aria-label="Key metrics">
          <div className="summary-card dash-kpi-card" onClick={() => navigate('/history')} style={{ cursor: 'pointer' }}>
            <span className="summary-icon">◈</span>
            <div>
              <small>TOTAL INCIDENTS</small>
              <strong className="dash-kpi-num">{incidents.length}</strong>
              <em>All time</em>
            </div>
          </div>
          <div className="summary-card dash-kpi-card" onClick={() => navigate('/history')} style={{ cursor: 'pointer' }}>
            <span className="summary-icon" style={{ color: 'var(--danger)', background: 'rgba(239,68,68,.12)' }}>⬡</span>
            <div>
              <small>ACTIVE / UNRESOLVED</small>
              <strong className="dash-kpi-num" style={{ color: activeCount > 0 ? 'var(--danger)' : 'var(--success)' }}>{activeCount}</strong>
              <em className={activeCount > 0 ? '' : 'up'}>Needs response</em>
            </div>
          </div>
          <div className="summary-card dash-kpi-card" onClick={() => navigate('/history')} style={{ cursor: 'pointer' }}>
            <span className="summary-icon" style={{ color: 'var(--success)', background: 'rgba(16,185,129,.12)' }}>✓</span>
            <div>
              <small>RESOLVED</small>
              <strong className="dash-kpi-num" style={{ color: 'var(--success)' }}>{resolvedCount}</strong>
              <em className="up">Closed incidents</em>
            </div>
          </div>
          <div className="summary-card dash-kpi-card">
            <span className="summary-icon cyan">◉</span>
            <div>
              <small>CATEGORIES</small>
              <strong className="dash-kpi-num">{incidentTypes.length}</strong>
              <em>AI classifications</em>
            </div>
          </div>
          <div className="summary-card dash-kpi-card">
            <span className="summary-icon amber">◷</span>
            <div>
              <small>RETENTION</small>
              <strong className="dash-kpi-num">10d</strong>
              <em>Auto-cleanup</em>
            </div>
          </div>
          <div className="summary-card dash-kpi-card">
            <span className="summary-icon" style={{ color: '#22d3ee', background: 'rgba(6,182,212,.12)' }}>📡</span>
            <div>
              <small>CAMERAS REGISTERED</small>
              <strong className="dash-kpi-num">{cameras.length}</strong>
              <em className={cameras.length > 0 ? 'up' : ''}>Network endpoints</em>
            </div>
          </div>
        </section>

        {/* ── MAIN DASHBOARD GRID ── */}
        <div className="dashboard-grid">
          {/* AEGIS Feature Spotlight */}
          <section className="dashboard-card dashboard-welcome dash-aegis-spotlight">
            <p className="section-kicker">FLAGSHIP NEURAL CORE</p>
            <h3>AEGIS 4D Pre-Cognitive Defense Matrix</h3>
            <p>Next-generation predictive trajectory engine with FLIR thermal thermography, 3D LiDAR SLAM depth analysis, biometric fall detection, real-time crowd surge prediction, and autonomous Telegram dispatch.</p>
            <div className="dash-aegis-features">
              {['FLIR Thermal', 'LiDAR SLAM 3D', 'Kinetic Impact', 'Bio-Fall AI', 'Loitering Detection', 'Telegram Dispatch'].map((f) => (
                <span key={f} className="dash-aegis-tag">{f}</span>
              ))}
            </div>
            <button className="login-button dash-aegis-launch-btn" onClick={() => { soundFX.playClick(); navigate('/aegis'); }}>
              Launch AEGIS Tactical Matrix <span>→</span>
            </button>
          </section>

          {/* Quick Actions */}
          <section className="dashboard-card dashboard-welcome dash-actions-card">
            <p className="section-kicker">QUICK ACTIONS</p>
            <h3>Start a monitoring session</h3>
            <p>Open the dedicated recording workspace to connect a camera, run TensorFlow AI inference, detect safety incidents, and dispatch alerts automatically.</p>
            <div className="dash-action-buttons">
              <button className="login-button" onClick={() => { soundFX.playClick(); navigate('/recording'); }}>Open Recording Workspace <span>→</span></button>
              <button className="login-button dash-history-btn" onClick={() => { soundFX.playClick(); navigate('/history'); }}>View Incident History <span>→</span></button>
            </div>
          </section>

          {/* Recent Activity */}
          <section className="dashboard-card dash-timeline-card">
            <div className="activity-heading">
              <div>
                <p className="section-kicker">RECENT ACTIVITY</p>
                <h3>Incident timeline</h3>
              </div>
              <button onClick={() => navigate('/history')} className="text-link">View full history →</button>
            </div>
            <div className="timeline">
              {incidents.slice(0, 6).map((incident) => {
                const isResolved = incident.resolved || incident.status === 'resolved';
                return (
                  <div className="timeline-item" key={incident.id}>
                    <span className={`timeline-dot ${isResolved ? 'success' : 'danger'}`} />
                    <div>
                      <strong>{incident.type?.replace(/_/g, ' ').toUpperCase()}</strong>
                      <small>{incident.details || 'Detected by Sentinel Engine'}</small>
                    </div>
                    <time>{new Date(incident.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</time>
                  </div>
                );
              })}
              {incidents.length === 0 && (
                <div className="empty-dashboard">No incidents recorded yet. Start monitoring to populate your timeline.</div>
              )}
            </div>
          </section>
        </div>

        {/* ── USER ADMIN (admin only) ── */}
        {sessionRole === 'admin' && (
          <section className="dashboard-card user-admin-card">
            <div className="activity-heading">
              <div><p className="section-kicker">ACCESS CONTROL</p><h3>Manage users</h3></div>
              <span className="admin-badge">ADMIN</span>
            </div>
            <form className="user-form" onSubmit={createUser}>
              <input type="email" placeholder="user@example.com" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} required />
              <input type="password" placeholder="Temporary password (10+ chars)" minLength="10" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} required />
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
                <option value="operator">Operator</option>
                <option value="viewer">Viewer</option>
                <option value="admin">Admin</option>
              </select>
              <button className="test-btn primary-action" type="submit">Add user</button>
            </form>
            {userError && <p className="error-notification">{userError}</p>}
            {createdCredentials && (
              <div className="created-credentials" aria-live="polite">
                <div><strong>User created</strong><span>{createdCredentials.email}</span></div>
                <label htmlFor="created-user-password">Temporary password</label>
                <code id="created-user-password" tabIndex="0">{createdCredentials.password}</code>
                <div className="credential-actions">
                  <button className="test-btn" type="button" onClick={copyCreatedPassword}>Copy password</button>
                  <button className="text-link" type="button" onClick={() => { setCreatedCredentials(null); setCredentialMessage(''); }}>Dismiss</button>
                  {credentialMessage && <span role="status">{credentialMessage}</span>}
                </div>
                <small>Share this password securely and ask the user to change it after first login.</small>
              </div>
            )}
            <div className="user-list">
              {users.map((user) => (
                <div className="user-row" key={user.id}>
                  <span>{user.email}</span>
                  <strong>{user.role}</strong>
                  <em className={user.active ? 'up' : ''}>{user.active ? 'Active' : 'Disabled'}</em>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── CAMERA REGISTRY ── */}
        <section className="dashboard-card camera-admin-card">
          <div className="activity-heading">
            <div>
              <p className="section-kicker">CAMERA REGISTRY</p>
              <h3>{sessionRole === 'admin' ? 'All registered cameras' : 'My registered cameras'}</h3>
            </div>
            <span className="admin-badge">{cameras.length} REGISTERED</span>
          </div>
          <p className="camera-note">Registration and signaling metadata only. Live remote video requires a camera publisher and WebRTC client.</p>
          <form className="camera-form" onSubmit={registerCamera}>
            <input placeholder="Camera name" value={newCamera.name} onChange={(e) => setNewCamera({ ...newCamera, name: e.target.value })} required />
            <input type="url" placeholder="Stream URL (optional)" value={newCamera.streamUrl} onChange={(e) => setNewCamera({ ...newCamera, streamUrl: e.target.value })} />
            <input placeholder="Location / metadata" value={newCamera.location} onChange={(e) => setNewCamera({ ...newCamera, location: e.target.value })} />
            <select value={newCamera.sourceType} onChange={(e) => setNewCamera({ ...newCamera, sourceType: e.target.value })}>
              <option value="publisher">Remote publisher</option>
              <option value="local">Local browser camera</option>
            </select>
            <button className="test-btn primary-action" type="submit">Register</button>
          </form>
          {cameraError && <p className="error-notification">{cameraError}</p>}
          <div className="camera-registry-list">
            {cameras.map((camera) => (
              <div className="camera-registry-row" key={camera.id}>
                <div>
                  <strong>{camera.name}</strong>
                  <small>{camera.location || camera.description || 'No metadata'}{sessionRole === 'admin' && camera.owner_email ? ` · ${camera.owner_email}` : ''}</small>
                </div>
                <span className="camera-state">{camera.source_type === 'local' ? 'Local / browser' : 'Publisher needed'}</span>
                <div>
                  <button className="text-link" type="button" onClick={() => navigate(`/camera-publisher/${camera.id}`)}>Publish</button>
                  <button className="text-link" type="button" onClick={() => removeCamera(camera)}>Remove</button>
                </div>
              </div>
            ))}
            {cameras.length === 0 && <div className="empty-dashboard">No cameras registered yet.</div>}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
