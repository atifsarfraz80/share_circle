import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  KeyRound,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { forgotPasswordRequest } from '../api/auth.js';
import { fieldErrorsFrom } from '../api/client.js';
import AuthField from '../components/AuthField.jsx';
import { BrandMark } from '../components/Icons.jsx';
import { Alert } from '../components/ui/Feedback.jsx';
import '../styles/auth.css';

export default function ForgotPassword() {
  const reduced = useReducedMotion();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  function handleChange(e) {
    setEmail(e.target.value);
    if (fieldErrors.email) setFieldErrors({});
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setResult(null);

    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setFieldErrors({ email: 'Enter a valid email address.' });
      return;
    }

    setFieldErrors({});
    setSubmitting(true);

    try {
      const data = await forgotPasswordRequest({ email: trimmed });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Could not process your request. Please try again.');
      setFieldErrors(fieldErrorsFrom(err));
    } finally {
      setSubmitting(false);
    }
  }

  function extractResetPath(resetUrl) {
    if (!resetUrl) return null;
    try {
      const parsed = new URL(resetUrl);
      return `${parsed.pathname}${parsed.search}`;
    } catch {
      return resetUrl;
    }
  }

  const directResetPath = extractResetPath(result?.resetUrl);

  return (
    <div className="sc-auth-layout">
      <aside className="sc-auth-aside" aria-label="Password Recovery">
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
            <span className="sc-auth-aside__eyebrow">Account Recovery</span>
            <h2 className="sc-auth-aside__title">
              Regain access to your community safely.
            </h2>
            <p className="sc-auth-aside__desc">
              Enter the email linked to your ShareCircle account and we’ll generate a secure, single-use reset link.
            </p>

            <ul className="sc-auth-points">
              <li>
                <ShieldCheck aria-hidden="true" />
                <span>Reset tokens are cryptographically hashed (SHA-256) in the database.</span>
              </li>
              <li>
                <Clock aria-hidden="true" />
                <span>Every link expires automatically after 30 minutes and works only once.</span>
              </li>
              <li>
                <KeyRound aria-hidden="true" />
                <span>Your existing listings and borrowing history stay completely intact.</span>
              </li>
            </ul>
          </div>

          <p className="sc-auth-aside__quote">
            “Good things are better when they’re shared.”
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
            <h1 className="sc-auth-card__title">Forgot your password?</h1>
            <p className="sc-auth-card__subtitle">
              Enter your registered email address and we’ll help you set a new password.
            </p>
          </div>

          {result ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Alert variant="success" title="Reset instructions ready">
                {result.message}
              </Alert>

              {directResetPath && (
                <Alert
                  variant="info"
                  title="Direct reset link (email delivery not configured)"
                  action={
                    <Link to={directResetPath} className="sc-btn sc-btn--brand sc-btn--sm">
                      <span>Continue to Reset Password</span>
                      <ArrowRight />
                    </Link>
                  }
                >
                  A secure, single-use reset token valid for {result.expiresInMinutes || 30} minutes has been stored in the database. Use the button below to choose your new password now.
                </Alert>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="sc-btn sc-btn--secondary sc-btn--full"
                  onClick={() => {
                    setResult(null);
                    setEmail('');
                  }}
                >
                  Try another email
                </button>
                <Link to="/login" className="sc-btn sc-btn--ghost sc-btn--full">
                  Return to Log in
                </Link>
              </div>
            </div>
          ) : (
            <form className="sc-auth-form" onSubmit={handleSubmit} noValidate>
              {error && <Alert variant="error">{error}</Alert>}

              <AuthField
                id="email"
                label="Email address"
                type="email"
                icon={Mail}
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={handleChange}
                error={fieldErrors.email}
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
                    <span>Generating reset link...</span>
                  </>
                ) : (
                  <>
                    <span>Send Reset Link</span>
                    <ArrowRight />
                  </>
                )}
              </button>
            </form>
          )}

          <p className="sc-auth-switch">
            Remembered your password? <Link to="/login">Log in</Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
