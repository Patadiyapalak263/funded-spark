import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Alert, Button, Modal } from '../common';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [health, setHealth] = useState({ state: 'checking', payload: null });
  const [healthModalOpen, setHealthModalOpen] = useState(false);

  const checkHealth = async () => {
    try {
      const data = await api.getHealth();
      setHealth({
        state: data.status === 'ok' ? 'ok' : 'degraded',
        payload: data,
      });
    } catch (error) {
      setHealth({
        state: 'down',
        payload: { message: error.message },
      });
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/login');
  };

  const healthLabel =
    health.state === 'ok'
      ? 'API Online'
      : health.state === 'degraded'
        ? 'DB Degraded'
        : health.state === 'checking'
          ? 'Checking API'
          : 'API Offline';

  const navLinkClass = ({ isActive }) => `fs-nav-link ${isActive ? 'is-active' : ''}`.trim();

  return (
    <>
      <header className="fs-navbar">
        <div className="fs-container">
          <div className="fs-navbar-inner">
            <Link to="/" className="fs-brand" onClick={() => setMobileOpen(false)}>
              <span className="fs-brand-mark" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />
                </svg>
              </span>
              <span>Funded Spark</span>
            </Link>

            <nav className="fs-nav-links fs-nav-desktop" aria-label="Primary navigation">
              <NavLink to="/" end className={navLinkClass}>
                Workspace
              </NavLink>
              {isAuthenticated ? (
                <NavLink to="/dashboard" className={navLinkClass}>
                  Dashboard
                </NavLink>
              ) : (
                <>
                  <NavLink to="/login" className={navLinkClass}>
                    Login
                  </NavLink>
                  <NavLink to="/register" className={navLinkClass}>
                    Register
                  </NavLink>
                  <NavLink to="/forgot-password" className={navLinkClass}>
                    Forgot Password
                  </NavLink>
                </>
              )}
            </nav>

            <div className="fs-nav-actions fs-nav-desktop">
              <button
                type="button"
                className="fs-health-pill"
                onClick={() => {
                  checkHealth();
                  setHealthModalOpen(true);
                }}
                title="View backend health status"
              >
                <span className={`fs-status-dot ${health.state}`} aria-hidden="true" />
                <span>{healthLabel}</span>
              </button>

              {isAuthenticated ? (
                <>
                  <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--fs-ink-muted)' }}>
                    {user?.fullName}
                  </span>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Sign out
                  </Button>
                </>
              ) : (
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              )}
            </div>

            <button
              type="button"
              className="fs-mobile-toggle"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {mobileOpen ? (
                  <path d="M18 6L6 18M6 6l12 12" />
                ) : (
                  <path d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>

          {mobileOpen && (
            <div className="fs-nav-mobile">
              <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
                Workspace
              </NavLink>
              {isAuthenticated ? (
                <>
                  <NavLink to="/dashboard" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                    Dashboard
                  </NavLink>
                  <Button variant="outline" size="sm" onClick={handleLogout}>
                    Sign out ({user?.fullName})
                  </Button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                    Login
                  </NavLink>
                  <NavLink to="/register" className={navLinkClass} onClick={() => setMobileOpen(false)}>
                    Register
                  </NavLink>
                  <NavLink
                    to="/forgot-password"
                    className={navLinkClass}
                    onClick={() => setMobileOpen(false)}
                  >
                    Forgot Password
                  </NavLink>
                </>
              )}
              <button
                type="button"
                className="fs-health-pill"
                style={{ alignSelf: 'flex-start', marginTop: '0.25rem' }}
                onClick={() => {
                  checkHealth();
                  setHealthModalOpen(true);
                }}
              >
                <span className={`fs-status-dot ${health.state}`} aria-hidden="true" />
                <span>{healthLabel}</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <Modal
        isOpen={healthModalOpen}
        onClose={() => setHealthModalOpen(false)}
        title="Backend API Health Check"
        subtitle="Live diagnostic from GET /api/health"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={checkHealth}>
              Refresh Status
            </Button>
            <Button variant="primary" size="sm" onClick={() => setHealthModalOpen(false)}>
              Close
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Alert
            variant={health.state === 'ok' ? 'success' : health.state === 'degraded' ? 'warning' : 'error'}
            title={healthLabel}
          >
            {health.state === 'ok'
              ? 'Express API server and MongoDB connection are healthy.'
              : health.state === 'degraded'
                ? 'Express API responded, but MongoDB is not connected.'
                : 'Could not connect to the backend Express server on port 5000.'}
          </Alert>
          <pre className="fs-code-box" style={{ margin: 0 }}>
            {JSON.stringify(health.payload, null, 2)}
          </pre>
        </div>
      </Modal>
    </>
  );
}
