import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="fs-footer">
      <div className="fs-container">
        <div className="fs-footer-grid">
          <div>
            <div className="fs-brand" style={{ color: '#ffffff', marginBottom: '0.65rem' }}>
              <span className="fs-brand-mark" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z" />
                </svg>
              </span>
              <span>Funded Spark</span>
            </div>
            <p style={{ margin: 0, maxWidth: '38ch', fontSize: '0.9rem', color: '#94a3b8' }}>
              Week 1 Internship Foundation: React component workspace paired with a hardened
              Express, MongoDB, bcrypt, and JWT authentication service.
            </p>
          </div>

          <div>
            <h3 className="fs-footer-heading">Authentication</h3>
            <ul className="fs-footer-list">
              <li>
                <Link to="/login">Sign in</Link>
              </li>
              <li>
                <Link to="/register">Create account</Link>
              </li>
              <li>
                <Link to="/forgot-password">Reset password</Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="fs-footer-heading">Architecture</h3>
            <ul className="fs-footer-list">
              <li>
                <Link to="/">UI Component System</Link>
              </li>
              <li>
                <Link to="/dashboard">Protected JWT Session</Link>
              </li>
              <li>
                <span style={{ color: '#94a3b8' }}>Express &bull; Helmet &bull; CORS &bull; MongoDB</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="fs-footer-bottom">
          <span>&copy; {new Date().getFullYear()} Funded Spark. All rights reserved.</span>
          <span>Week 1 Deliverable &mdash; Setup &amp; Authentication</span>
        </div>
      </div>
    </footer>
  );
}
