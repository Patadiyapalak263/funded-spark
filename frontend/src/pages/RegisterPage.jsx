import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Input, Modal } from '../components/common';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const ROLES = [
  { id: 'founder', label: 'Founder' },
  { id: 'investor', label: 'Investor' },
  { id: 'member', label: 'Team Member' },
];

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', cls: '' };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) || password.length >= 12) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', cls: 'active-weak' };
  if (score === 2) return { score: 2, label: 'Fair', cls: 'active-fair' };
  if (score === 3) return { score: 3, label: 'Good', cls: 'active-good' };
  return { score: 4, label: 'Strong', cls: 'active-strong' };
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    role: 'founder',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  const strength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  const validate = () => {
    const errors = {};
    if (form.fullName.trim().length < 2) {
      errors.fullName = 'Full name must be at least 2 characters.';
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (form.password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    } else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
      errors.password = 'Password must include at least one letter and one number.';
    }
    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    if (!form.acceptTerms) {
      errors.acceptTerms = 'Please accept the workspace terms to continue.';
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
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        role: form.role,
        password: form.password,
      });
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(error.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="fs-auth-section">
      <div className="fs-card fs-auth-card">
        <div className="fs-auth-header">
          <span className="fs-badge">Get Started</span>
          <h1 className="fs-auth-title">Create your Funded Spark account</h1>
          <p className="fs-auth-subtitle">
            Join the platform as a founder, investor, or team member.
          </p>
        </div>

        <form className="fs-form" onSubmit={handleSubmit} noValidate>
          {serverError && (
            <Alert
              variant="error"
              title="Registration error"
              dismissible
              onDismiss={() => setServerError('')}
            >
              {serverError}
            </Alert>
          )}

          <Input
            label="Full name"
            name="fullName"
            type="text"
            placeholder="Alex Rivera"
            autoComplete="name"
            required
            value={form.fullName}
            onChange={handleChange('fullName')}
            error={fieldErrors.fullName}
          />

          <Input
            label="Work email"
            name="email"
            type="email"
            placeholder="alex@fundedspark.io"
            autoComplete="email"
            required
            value={form.email}
            onChange={handleChange('email')}
            error={fieldErrors.email}
          />

          <div className="fs-field">
            <span className="fs-label">Account role</span>
            <div className="fs-role-grid" role="radiogroup" aria-label="Account role">
              {ROLES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={form.role === item.id}
                  className={`fs-role-option ${form.role === item.id ? 'is-selected' : ''}`}
                  onClick={() => setForm((prev) => ({ ...prev, role: item.id }))}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <Input
              label="Password"
              name="password"
              type="password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              required
              value={form.password}
              onChange={handleChange('password')}
              error={fieldErrors.password}
              hint="Use 8+ characters with at least one letter and one number."
            />
            {form.password && (
              <div style={{ marginTop: '0.4rem' }}>
                <div className="fs-strength-bars" aria-hidden="true">
                  {[1, 2, 3, 4].map((step) => (
                    <span
                      key={step}
                      className={`fs-strength-bar ${strength.score >= step ? strength.cls : ''}`}
                    />
                  ))}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--fs-ink-subtle)', marginTop: '0.25rem' }}>
                  Strength: <strong>{strength.label}</strong>
                </div>
              </div>
            )}
          </div>

          <Input
            label="Confirm password"
            name="confirmPassword"
            type="password"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            required
            value={form.confirmPassword}
            onChange={handleChange('confirmPassword')}
            error={fieldErrors.confirmPassword}
          />

          <div>
            <label className="fs-checkbox-label">
              <input
                type="checkbox"
                checked={form.acceptTerms}
                onChange={handleChange('acceptTerms')}
              />
              <span>
                I agree to the{' '}
                <button type="button" className="fs-link-btn" onClick={() => setTermsModalOpen(true)}>
                  Funded Spark Terms &amp; Privacy Policy
                </button>
              </span>
            </label>
            {fieldErrors.acceptTerms && (
              <p className="fs-field-error" style={{ marginTop: '0.35rem' }} role="alert">
                {fieldErrors.acceptTerms}
              </p>
            )}
          </div>

          <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
            Create Account
          </Button>
        </form>

        <div
          style={{
            marginTop: '1.4rem',
            paddingTop: '1.15rem',
            borderTop: '1px solid var(--fs-border)',
            textAlign: 'center',
            fontSize: '0.88rem',
            color: 'var(--fs-ink-muted)',
          }}
        >
          Already have an account?{' '}
          <Link to="/login" className="fs-link">
            Sign in
          </Link>
        </div>
      </div>

      <Modal
        isOpen={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        title="Funded Spark Workspace Terms"
        subtitle="Security and privacy commitments"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setTermsModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setForm((prev) => ({ ...prev, acceptTerms: true }));
                setFieldErrors((prev) => ({ ...prev, acceptTerms: '' }));
                setTermsModalOpen(false);
              }}
            >
              Accept Terms
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <p style={{ margin: 0 }}>
            1. Passwords are salted and hashed with <strong>bcrypt</strong> before storage and are
            never transmitted in API responses.
          </p>
          <p style={{ margin: 0 }}>
            2. Authentication sessions use signed <strong>JSON Web Tokens (JWT)</strong> validated by
            protected server endpoints.
          </p>
          <p style={{ margin: 0 }}>
            3. All requests are guarded by Helmet security headers and strict CORS origin policies.
          </p>
        </div>
      </Modal>
    </section>
  );
}
