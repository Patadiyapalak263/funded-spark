import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, Button, Input, Modal } from '../components/common';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: true,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);

  const infoMessage = location.state?.message || '';

  const validate = () => {
    const errors = {};
    if (!EMAIL_REGEX.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');
    try {
      await login({
        email: form.email.trim(),
        password: form.password,
      });
      const destination = location.state?.from?.pathname || '/dashboard';
      navigate(destination, { replace: true });
    } catch (error) {
      setServerError(error.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="fs-auth-section">
      <div className="fs-card fs-auth-card">
        <div className="fs-auth-header">
          <span className="fs-badge">Welcome Back</span>
          <h1 className="fs-auth-title">Sign in to Funded Spark</h1>
          <p className="fs-auth-subtitle">
            Access your founder or investor workspace with your registered credentials.
          </p>
        </div>

        <form className="fs-form" onSubmit={handleSubmit} noValidate>
          {infoMessage && <Alert variant="success">{infoMessage}</Alert>}

          {serverError && (
            <Alert variant="error" title="Sign in failed" dismissible onDismiss={() => setServerError('')}>
              {serverError}
            </Alert>
          )}

          <Input
            label="Email address"
            name="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            required
            value={form.email}
            onChange={handleChange('email')}
            error={fieldErrors.email}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            required
            value={form.password}
            onChange={handleChange('password')}
            error={fieldErrors.password}
          />

          <div className="fs-form-row">
            <label className="fs-checkbox-label">
              <input
                type="checkbox"
                checked={form.rememberMe}
                onChange={handleChange('rememberMe')}
              />
              <span>Keep me signed in</span>
            </label>

            <Link to="/forgot-password" className="fs-link">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
            Sign In
          </Button>
        </form>

        <div
          style={{
            marginTop: '1.4rem',
            paddingTop: '1.15rem',
            borderTop: '1px solid var(--fs-border)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '0.5rem',
            fontSize: '0.88rem',
            color: 'var(--fs-ink-muted)',
          }}
        >
          <span>
            New to Funded Spark?{' '}
            <Link to="/register" className="fs-link">
              Create account
            </Link>
          </span>
          <button type="button" className="fs-link-btn" onClick={() => setHelpModalOpen(true)}>
            Sign-in help
          </button>
        </div>
      </div>

      <Modal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
        title="Sign-in Assistance"
        subtitle="Authentication details for Funded Spark"
        footer={
          <Button variant="primary" size="sm" onClick={() => setHelpModalOpen(false)}>
            Got it
          </Button>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <p style={{ margin: 0 }}>
            Your session is authenticated using a signed JSON Web Token (JWT) issued by{' '}
            <code>POST /api/auth/login</code>.
          </p>
          <p style={{ margin: 0 }}>
            If you forgot your password, visit the{' '}
            <Link to="/forgot-password" className="fs-link" onClick={() => setHelpModalOpen(false)}>
              Forgot Password
            </Link>{' '}
            page to generate a reset token and update your credentials.
          </p>
        </div>
      </Modal>
    </section>
  );
}
