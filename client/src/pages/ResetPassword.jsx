import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { resetPasswordRequest } from '../api/auth.js';
import { fieldErrorsFrom } from '../api/client.js';
import AuthField from '../components/AuthField.jsx';
import { BrandMark } from '../components/Icons.jsx';
import { Alert } from '../components/ui/Feedback.jsx';
import '../styles/auth.css';

export default function ResetPassword() {
  const reduced = useReducedMotion();
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') || '';

  const [form, setForm] = useState({
    token: initialToken,
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function validateClient() {
    const errors = {};
    if (!form.token.trim() || form.token.trim().length < 16) {
      errors.token = 'A valid reset token is required. Request a fresh link if missing.';
    }
    if (form.password.length < 8) {
      errors.password = 'New password must be at least 8 characters.';
    } else if (form.password.length > 72) {
      errors.password = 'New password must be at most 72 characters.';
    }
    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Passwords do not match.';
    }
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const clientErrors = validateClient();
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const data = await resetPasswordRequest({
        token: form.token.trim(),
        password: form.password,
      });
      setSuccessMessage(
        data?.message || 'Your password has been updated. You can now log in.',
      );
    } catch (err) {
      setError(err.message || 'Could not reset password. The link may have expired.');
      setFieldErrors(fieldErrorsFrom(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="sc-auth-layout">
      <aside className="sc-auth-aside" aria-label="Set a new password">
        <img
          src="/images/auth-community.jpg"
          alt=""
          className="sc-auth-aside__bg"
          aria-hidden="true"
        />
        <div className="sc-auth-aside__overlay" aria-hidden="true" />

        <div className="sc-auth-aside__content">
          <Link to="/" className="sc-brand">
            <span className="sc-brand__mark">
              <BrandMark />
            </span>
            <span>ShareCircle</span>
          </Link>

          <div className="sc-auth-aside__middle">
            <span className="sc-auth-aside__eyebrow">Security Update</span>
            <h2 className="sc-auth-aside__title">
              Choose a fresh, strong password.
            </h2>
            <p className="sc-auth-aside__desc">
              Once saved, your reset link is immediately invalidated and your new password is hashed securely with bcrypt.
            </p>

            <ul className="sc-auth-points">
              <li>
                <ShieldCheck aria-hidden="true" />
                <span>Use at least 8 characters that you don’t reuse on other services.</span>
              </li>
              <li>
                <CheckCircle2 aria-hidden="true" />
                <span>All prior unused reset links for your account are automatically revoked.</span>
              </li>
            </ul>
          </div>

          <p className="sc-auth-aside__quote">
            “Community isn’t just where we live. It’s what we make possible together.”
          </p>
        </div>
      </aside>

      <main className="sc-auth-main">
        <div className="sc-auth-topbar">
          <Link to="/" className="sc-brand sc-auth-mobile-brand">
            <span className="sc-brand__mark">
              <BrandMark />
            </span>
            <span>ShareCircle</span>
          </Link>
          <Link to="/login" className="sc-auth-back">
            <ArrowLeft aria-hidden="true" />
            <span>Back to Log in</span>
          </Link>
        </div>

        <motion.div
          className="sc-auth-card"
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="sc-auth-card__head">
            <h1 className="sc-auth-card__title">Set a new password</h1>
            <p className="sc-auth-card__subtitle">
              Enter your new password below to complete recovery.
            </p>
          </div>

          {successMessage ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Alert variant="success" title="Password updated">
                {successMessage}
              </Alert>
              <Link to="/login" className="sc-btn sc-btn--brand sc-btn--lg sc-btn--full">
                <span>Log in with New Password</span>
                <ArrowRight />
              </Link>
            </div>
          ) : (
            <form className="sc-auth-form" onSubmit={handleSubmit} noValidate>
              {error && (
                <Alert
                  variant="error"
                  action={
                    <Link to="/forgot-password" className="sc-btn sc-btn--secondary sc-btn--sm">
                      Request a new link
                    </Link>
                  }
                >
                  {error}
                </Alert>
              )}

              {!initialToken && (
                <AuthField
                  id="token"
                  label="Reset token"
                  icon={KeyRound}
                  placeholder="Paste the token from your reset link"
                  autoComplete="off"
                  value={form.token}
                  onChange={handleChange}
                  error={fieldErrors.token}
                  required
                />
              )}

              <AuthField
                id="password"
                label="New password"
                type="password"
                icon={Lock}
                placeholder="At least 8 characters"
                autoComplete="new-password"
                hint="Must be 8 to 72 characters."
                value={form.password}
                onChange={handleChange}
                error={fieldErrors.password}
                required
              />

              <AuthField
                id="confirmPassword"
                label="Confirm new password"
                type="password"
                icon={Lock}
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={handleChange}
                error={fieldErrors.confirmPassword}
                required
              />

              <button
                type="submit"
                className="sc-btn sc-btn--brand sc-btn--lg sc-btn--full"
                disabled={submitting}
                style={{ marginTop: 6 }}
              >
                {submitting ? (
                  <>
                    <span className="sc-spinner" aria-hidden="true" />
                    <span>Updating password...</span>
                  </>
                ) : (
                  <>
                    <span>Update Password</span>
                    <ArrowRight />
                  </>
                )}
              </button>
            </form>
          )}

          <p className="sc-auth-switch">
            Need a fresh link? <Link to="/forgot-password">Request password reset</Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
