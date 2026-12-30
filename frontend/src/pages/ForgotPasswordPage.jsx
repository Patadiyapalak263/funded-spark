import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Alert, Button, Input, Modal } from '../components/common';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPasswordPage() {
  const { persistSession } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('request');
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [devToken, setDevToken] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const handleRequestReset = async (event) => {
    event.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.forgotPassword({ email: email.trim() });
      setSuccessMsg(response.message);
      if (response.devResetToken) {
        setDevToken(response.devResetToken);
        setResetToken(response.devResetToken);
      } else {
        setDevToken('');
      }
      setConfirmModalOpen(true);
    } catch (err) {
      setError(err.message || 'Unable to process password reset request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    setError('');

    if (!resetToken.trim()) {
      setError('Reset token is required.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError('Password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.resetPassword({
        token: resetToken.trim(),
        password: newPassword,
      });
      if (response.token && response.user) {
        persistSession(response.token, response.user);
        navigate('/dashboard', { replace: true });
      } else {
        navigate('/login', {
          replace: true,
          state: { message: 'Password updated successfully. You can now sign in.' },
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="fs-auth-section">
      <div className="fs-card fs-auth-card">
        <div className="fs-auth-header">
          <span className="fs-badge">Account Recovery</span>
          <h1 className="fs-auth-title">
            {step === 'request' ? 'Forgot your password?' : 'Set a new password'}
          </h1>
          <p className="fs-auth-subtitle">
            {step === 'request'
              ? 'Enter your account email and we will generate a time-limited reset token.'
              : 'Enter your reset token and choose a strong new password.'}
          </p>
        </div>

        {error && (
          <Alert
            variant="error"
            title="Action required"
            dismissible
            onDismiss={() => setError('')}
            className="fs-mb"
          >
            {error}
          </Alert>
        )}

        {successMsg && (
          <div style={{ marginBottom: '1rem' }}>
            <Alert variant="success" title="Reset Requested">
              {successMsg}
            </Alert>
          </div>
        )}

        {step === 'request' ? (
          <form className="fs-form" onSubmit={handleRequestReset} noValidate style={{ marginTop: error ? '1rem' : 0 }}>
            <Input
              label="Registered email address"
              name="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
              Send Reset Instructions
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setError('');
                setStep('reset');
              }}
            >
              Already have a reset token?
            </Button>
          </form>
        ) : (
          <form className="fs-form" onSubmit={handleResetPassword} noValidate style={{ marginTop: error ? '1rem' : 0 }}>
            <Input
              label="Reset token"
              name="token"
              type="text"
              placeholder="Paste your 48-character reset token"
              required
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
            />

            <Input
              label="New password"
              name="newPassword"
              type="password"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              hint="Include at least one letter and one number."
            />

            <Input
              label="Confirm new password"
              name="confirmPassword"
              type="password"
              placeholder="Re-enter your new password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button type="submit" variant="primary" size="lg" fullWidth loading={submitting}>
              Reset Password
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setError('');
                setStep('request');
              }}
            >
              &larr; Request a new token
            </Button>
          </form>
        )}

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
          Remembered your password?{' '}
          <Link to="/login" className="fs-link">
            Back to Sign In
          </Link>
        </div>
      </div>

      <Modal
        isOpen={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        title="Password Reset Instructions"
        subtitle="Check your inbox or use the local development token"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmModalOpen(false)}>
              Close
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setConfirmModalOpen(false);
                setStep('reset');
              }}
            >
              Enter New Password
            </Button>
          </>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          <Alert variant="info">
            If an account matches <strong>{email}</strong>, a 15-minute reset token was generated.
          </Alert>
          {devToken && (
            <div>
              <p style={{ margin: '0 0 0.45rem', fontSize: '0.84rem', fontWeight: 600 }}>
                Development Reset Token (non-production preview):
              </p>
              <div className="fs-code-box">{devToken}</div>
            </div>
          )}
        </div>
      </Modal>
    </section>
  );
}
