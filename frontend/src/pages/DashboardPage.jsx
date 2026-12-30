import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Modal } from '../components/common';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, token, logout, refreshProfile } = useAuth();
  const navigate = useNavigate();

  const [refreshing, setRefreshing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [tokenModalOpen, setTokenModalOpen] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    setStatusMessage('');
    const freshUser = await refreshProfile();
    if (freshUser) {
      setStatusMessage('Session verified with GET /api/auth/me.');
    }
    setRefreshing(false);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <section className="fs-section">
      <div className="fs-container">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <div>
            <span className="fs-badge">Authenticated Session</span>
            <h1 className="fs-section-title" style={{ marginTop: '0.55rem' }}>
              Welcome, {user?.fullName}
            </h1>
            <p className="fs-section-subtitle" style={{ marginBottom: 0 }}>
              Your JWT-protected Funded Spark workspace is active.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Button variant="outline" size="sm" loading={refreshing} onClick={handleRefresh}>
              Verify Session
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setTokenModalOpen(true)}>
              Inspect JWT
            </Button>
            <Button variant="danger" size="sm" onClick={handleLogout}>
              Sign Out
            </Button>
          </div>
        </div>

        {statusMessage && (
          <div style={{ marginBottom: '1.25rem' }}>
            <Alert variant="success" dismissible onDismiss={() => setStatusMessage('')}>
              {statusMessage}
            </Alert>
          </div>
        )}

        <div className="fs-grid-3">
          <div className="fs-card" style={{ padding: '1.35rem', boxShadow: 'var(--fs-shadow-sm)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--fs-ink-subtle)' }}>Account Email</div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: '0.3rem' }}>
              {user?.email}
            </div>
          </div>

          <div className="fs-card" style={{ padding: '1.35rem', boxShadow: 'var(--fs-shadow-sm)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--fs-ink-subtle)' }}>Workspace Role</div>
            <div
              style={{
                fontWeight: 700,
                fontSize: '1.05rem',
                marginTop: '0.3rem',
                textTransform: 'capitalize',
              }}
            >
              {user?.role}
            </div>
          </div>

          <div className="fs-card" style={{ padding: '1.35rem', boxShadow: 'var(--fs-shadow-sm)' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--fs-ink-subtle)' }}>Last Login</div>
            <div style={{ fontWeight: 700, fontSize: '1.05rem', marginTop: '0.3rem' }}>
              {user?.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Just now'}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={tokenModalOpen}
        onClose={() => setTokenModalOpen(false)}
        title="Active JWT Session Token"
        subtitle="Stored client-side and sent as Authorization: Bearer <token>"
        footer={
          <Button variant="primary" size="sm" onClick={() => setTokenModalOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="fs-code-box">{token}</div>
      </Modal>
    </section>
  );
}
