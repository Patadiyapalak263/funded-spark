import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Input, Modal } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export default function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState('');
  const [loadingHealth, setLoadingHealth] = useState(true);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoEmail, setDemoEmail] = useState('');

  const loadHealth = async () => {
    setLoadingHealth(true);
    setHealthError('');
    try {
      const data = await api.getHealth();
      setHealth(data);
    } catch (error) {
      setHealth(null);
      setHealthError(error.message || 'Backend API unreachable.');
    } finally {
      setLoadingHealth(false);
    }
  };

  useEffect(() => {
    loadHealth();
  }, []);

  return (
    <>
      <section className="fs-hero">
        <div className="fs-container">
          <div className="fs-hero-grid">
            <div>
              <span className="fs-badge">Week 1 Milestone &bull; Setup &amp; Authentication</span>
              <h1 className="fs-hero-title">
                Fueling startup momentum with secure, modern authentication.
              </h1>
              <p className="fs-hero-subtitle">
                Welcome to the <strong>Funded Spark</strong> workspace. Built with a reusable React UI
                system and an Express + MongoDB backend secured by Helmet, CORS, bcrypt password
                hashing, and JWT tokens.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
                {isAuthenticated ? (
                  <Link to="/dashboard">
                    <Button variant="primary" size="lg">
                      Open Dashboard ({user?.fullName})
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link to="/register">
                      <Button variant="primary" size="lg">
                        Create Account
                      </Button>
                    </Link>
                    <Link to="/login">
                      <Button variant="outline" size="lg">
                        Sign In
                      </Button>
                    </Link>
                  </>
                )}
                <Button variant="ghost" size="lg" onClick={() => setDemoModalOpen(true)}>
                  Preview Modal
                </Button>
              </div>
            </div>

            <div className="fs-card" style={{ padding: '1.5rem' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1rem',
                }}
              >
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
                    Live Backend Health
                  </h2>
                  <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--fs-ink-muted)' }}>
                    Endpoint: <code>GET /api/health</code>
                  </p>
                </div>
                <Button variant="outline" size="sm" loading={loadingHealth} onClick={loadHealth}>
                  Refresh
                </Button>
              </div>

              {healthError ? (
                <Alert variant="error" title="API Offline">
                  {healthError}
                </Alert>
              ) : health ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <Alert
                    variant={health.status === 'ok' ? 'success' : 'warning'}
                    title={health.status === 'ok' ? 'All Systems Operational' : 'Database Degraded'}
                  >
                    Service <strong>{health.service}</strong> is running with MongoDB state:{' '}
                    <strong>{health.database?.state}</strong>.
                  </Alert>

                  <div className="fs-grid-2" style={{ gap: '0.75rem' }}>
                    <div
                      style={{
                        padding: '0.75rem',
                        borderRadius: '10px',
                        background: 'var(--fs-bg)',
                        border: '1px solid var(--fs-border)',
                      }}
                    >
                      <div style={{ fontSize: '0.75rem', color: 'var(--fs-ink-subtle)' }}>Database</div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        {health.database?.name || 'funded-spark'}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '0.75rem',
                        borderRadius: '10px',
                        background: 'var(--fs-bg)',
                        border: '1px solid var(--fs-border)',
                      }}
                    >
                      <div style={{ fontSize: '0.75rem', color: 'var(--fs-ink-subtle)' }}>Uptime</div>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                        {health.uptimeSeconds ?? 0}s
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <Alert variant="info">Checking backend health...</Alert>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="fs-section">
        <div className="fs-container">
          <h2 className="fs-section-title">Week 1 Deliverables Ready</h2>
          <p className="fs-section-subtitle">
            Every frontend component and backend security layer requested in the sprint checklist.
          </p>

          <div className="fs-grid-3">
            <div className="fs-card" style={{ padding: '1.35rem', boxShadow: 'var(--fs-shadow-sm)' }}>
              <h3 style={{ margin: '0 0 0.45rem', fontSize: '1.02rem' }}>Reusable UI System</h3>
              <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--fs-ink-muted)' }}>
                Includes accessible <code>Navbar</code>, <code>Footer</code>, <code>Button</code>,{' '}
                <code>Input</code>, <code>Modal</code>, and <code>Alert</code> primitives.
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <Button size="sm" variant="primary" onClick={() => setDemoModalOpen(true)}>
                  Open Modal
                </Button>
                <Button size="sm" variant="secondary">
                  Secondary
                </Button>
                <Button size="sm" variant="outline">
                  Outline
                </Button>
              </div>
            </div>

            <div className="fs-card" style={{ padding: '1.35rem', boxShadow: 'var(--fs-shadow-sm)' }}>
              <h3 style={{ margin: '0 0 0.45rem', fontSize: '1.02rem' }}>Authentication Flows</h3>
              <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--fs-ink-muted)' }}>
                Full Login, Registration with role selection &amp; password strength, and Forgot
                Password reset workflow.
              </p>
              <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                <Link to="/login" className="fs-link">
                  Login &rarr;
                </Link>
                <Link to="/register" className="fs-link">
                  Register &rarr;
                </Link>
                <Link to="/forgot-password" className="fs-link">
                  Forgot Password &rarr;
                </Link>
              </div>
            </div>

            <div className="fs-card" style={{ padding: '1.35rem', boxShadow: 'var(--fs-shadow-sm)' }}>
              <h3 style={{ margin: '0 0 0.45rem', fontSize: '1.02rem' }}>Hardened Express API</h3>
              <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--fs-ink-muted)' }}>
                Secured with <strong>Helmet</strong> headers, strict <strong>CORS</strong>, Mongoose{' '}
                <code>User</code> schema, <strong>bcrypt</strong> hashing, and <strong>JWT</strong>{' '}
                auth.
              </p>
              <Alert variant="info">
                All passwords are salted and hashed prior to persistence.
              </Alert>
            </div>
          </div>
        </div>
      </section>

      <Modal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        title="Funded Spark Early Access"
        subtitle="Example interactive dialog built with the reusable Modal, Input, Alert, and Button components."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDemoModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setDemoModalOpen(false);
              }}
            >
              Done
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Alert variant="info" title="Component Preview">
            Press <kbd>Esc</kbd> or click outside to verify accessible modal dismissal.
          </Alert>
          <Input
            label="Quick Preview Input"
            type="email"
            placeholder="founder@fundedspark.io"
            value={demoEmail}
            onChange={(e) => setDemoEmail(e.target.value)}
            hint="Demonstrates the reusable Input component inside a Modal."
          />
        </div>
      </Modal>
    </>
  );
}
