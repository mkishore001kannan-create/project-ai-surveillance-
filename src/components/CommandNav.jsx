import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../useTheme';
import { useLiveEvents } from '../utils/useLiveEvents';
import { soundFX } from '../utils/audioAlerts';

const CommandNav = ({ activeThreat = 'NOMINAL' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [now, setNow] = useState(new Date());
  const [isMuted, setIsMuted] = useState(soundFX.isMuted());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isConnected } = useLiveEvents();

  const session = JSON.parse(localStorage.getItem('sentinel_session') || '{}');
  const sessionRole = session.role || 'operator';
  const sessionEmail = session.email || 'operator@sentinel.ai';

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleNav = (path) => {
    soundFX.playClick(1400);
    setMobileMenuOpen(false);
    navigate(path);
  };

  const handleSignOut = () => {
    soundFX.playClick(800);
    localStorage.removeItem('sentinel_token');
    localStorage.removeItem('sentinel_session');
    navigate('/');
  };

  const toggleSound = () => {
    const next = soundFX.toggleMute();
    setIsMuted(next);
    if (!next) soundFX.playBeep(1200);
  };

  const currentPath = location.pathname;

  const getThreatClass = () => {
    switch (activeThreat) {
      case 'CRITICAL': return 'threat-critical';
      case 'ELEVATED': return 'threat-elevated';
      default: return 'threat-nominal';
    }
  };

  return (
    <header className="command-nav-root">
      <div className="command-nav-inner">
        {/* Brand Lockup */}
        <div className="nav-brand-section" onClick={() => handleNav('/dashboard')} role="button" tabIndex={0}>
          <div className="nav-brand-icon">✦</div>
          <div className="nav-brand-text">
            <span className="nav-brand-kicker">SENTINEL // OPERATIONS</span>
            <div className="nav-brand-name">
              COMMAND MATRIX
              <span className="nav-pulse-beacon" />
            </div>
          </div>
        </div>

        {/* Tactical DEFCON Barometer */}
        <div className={`nav-threat-gauge ${getThreatClass()}`}>
          <span className="threat-reticle" />
          <div className="threat-details">
            <span className="threat-tag">DEFCON STATUS</span>
            <span className="threat-value">{activeThreat}</span>
          </div>
        </div>

        {/* Primary Route Switcher */}
        <nav className={`nav-route-links ${mobileMenuOpen ? 'mobile-open' : ''}`}>
          <button
            type="button"
            className={`nav-link-btn ${currentPath === '/dashboard' ? 'active' : ''}`}
            onClick={() => handleNav('/dashboard')}
          >
            <span className="nav-link-icon">▦</span>
            <span>Dashboard</span>
          </button>

          <button
            type="button"
            className={`nav-link-btn aegis-link ${currentPath === '/aegis' || currentPath === '/omni-vision' ? 'active' : ''}`}
            onClick={() => handleNav('/aegis')}
          >
            <span className="nav-aegis-dot" />
            <span className="nav-link-icon">✦</span>
            <span>AEGIS 4D</span>
          </button>

          <button
            type="button"
            className={`nav-link-btn ${currentPath === '/recording' || currentPath === '/safety-monitoring-system' ? 'active' : ''}`}
            onClick={() => handleNav('/recording')}
          >
            <span className="nav-link-icon">●</span>
            <span>Live Monitor</span>
          </button>

          <button
            type="button"
            className={`nav-link-btn ${currentPath === '/history' ? 'active' : ''}`}
            onClick={() => handleNav('/history')}
          >
            <span className="nav-link-icon">📋</span>
            <span>Incident Audit</span>
          </button>
        </nav>

        {/* Right Actions & Utilities */}
        <div className="nav-utility-section">
          {/* Live Telemetry Clock */}
          <div className="nav-clock-box">
            <span className="nav-clock-time">
              {now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false })}
            </span>
            <span className="nav-clock-meta">
              IST · {now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
            </span>
          </div>

          {/* WebSocket Sync Status */}
          <div className={`nav-ws-status ${isConnected ? 'online' : 'offline'}`} title={isConnected ? 'Live WebSocket event stream connected' : 'Connecting to event server...'}>
            <span className="ws-dot" />
            <span className="ws-text">{isConnected ? 'LIVE SYNC' : 'OFFLINE'}</span>
          </div>

          {/* Audio Mute Toggle */}
          <button
            type="button"
            className={`nav-icon-btn ${isMuted ? 'muted' : ''}`}
            onClick={toggleSound}
            title={isMuted ? 'Tactical Audio Muted (Click to Unmute)' : 'Tactical Audio Active (Click to Mute)'}
            aria-label="Toggle sound"
          >
            {isMuted ? '🔇' : '🔊'}
          </button>

          {/* Appearance Mode */}
          <div className="nav-theme-switcher" role="group" aria-label="Theme mode">
            {['light', 'dark', 'system'].map((opt) => (
              <button
                key={opt}
                type="button"
                className={theme === opt ? 'selected' : ''}
                onClick={() => {
                  soundFX.playClick(1000);
                  setTheme(opt);
                }}
                title={`Set appearance to ${opt}`}
              >
                {opt === 'light' ? '☼' : opt === 'dark' ? '◑' : '◐'}
              </button>
            ))}
          </div>

          {/* Operator Profile Badge */}
          <div className="nav-operator-badge">
            <div className="operator-avatar">{sessionRole.charAt(0).toUpperCase()}</div>
            <div className="operator-details">
              <span className="operator-role">{sessionRole.toUpperCase()}</span>
              <span className="operator-name">{sessionEmail.split('@')[0]}</span>
            </div>
            <button
              type="button"
              className="nav-signout-btn"
              onClick={handleSignOut}
              title="Sign out of operations console"
            >
              Sign out
            </button>
          </div>

          {/* Mobile Menu Hamburger */}
          <button
            type="button"
            className="nav-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>
    </header>
  );
};

export default CommandNav;
