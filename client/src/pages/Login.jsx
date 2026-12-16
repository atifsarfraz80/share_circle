import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck2,
  Lock,
  Mail,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/useAuth.js';
import { fieldErrorsFrom } from '../api/client.js';
import AuthField from '../components/AuthField.jsx';
import { BrandMark } from '../components/Icons.jsx';
import { Alert } from '../components/ui/Feedback.jsx';
import '../styles/auth.css';

export default function Login() {
  const { login } = useAuth();
  const location = useLocation();
  const reduced = useReducedMotion();

  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const redirectedFrom = location.state?.from?.pathname;

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function validateClient() {
    const nextErrors = {};
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      nextErrors.password = 'Enter your password to continue.';
    }
    return nextErrors;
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
      await login({
        email: form.email.trim(),
        password: form.password,
      });
    } catch (err) {
      setError(err.message || 'Could not log you in. Please verify your credentials.');
      setFieldErrors(fieldErrorsFrom(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="sc-auth-layout">
      {/* Left Brand Story Panel */}
      <aside className="sc-auth-aside" aria-label="About ShareCircle">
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
            <span className="sc-auth-aside__eyebrow">Welcome back</span>
            <h2 className="sc-auth-aside__title">
              Your community’s shared shelf is waiting.
            </h2>
            <p className="sc-auth-aside__desc">
              Sign in to browse items shared by members in your circle, track active borrow dates, and respond to incoming requests.
            </p>

            <ul className="sc-auth-points">
              <li>
                <ShieldCheck aria-hidden="true" />
                <span>Private listings visible only to members of your verified community.</span>
              </li>
              <li>
                <CalendarCheck2 aria-hidden="true" />
                <span>Overlap-safe request approvals keep every borrow schedule clear.</span>
              </li>
              <li>
                <Users aria-hidden="true" />
                <span>Personal emails stay private — coordinate safely by name and dates.</span>
              </li>
            </ul>
          </div>

          <p className="sc-auth-aside__quote">
            “Good things are better when they’re shared.”
          </p>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="sc-auth-main">
        <div className="sc-auth-topbar">
          <Link to="/" className="sc-brand sc-auth-mobile-brand">
            <span className="sc-brand__mark">
              <BrandMark />
            </span>
            <span>ShareCircle</span>
          </Link>
          <Link to="/" className="sc-auth-back">
            <ArrowLeft aria-hidden="true" />
            <span>Back to Home</span>
          </Link>
        </div>

        <motion.div
          className="sc-auth-card"
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="sc-auth-card__head">
            <h1 className="sc-auth-card__title">Log in to ShareCircle</h1>
            <p className="sc-auth-card__subtitle">
              Enter your email and password to access your community.
            </p>
          </div>

          <form className="sc-auth-form" onSubmit={handleSubmit} noValidate>
            {redirectedFrom && !error && (
              <Alert variant="info">
                Sign in to access your community items and requests. You’ll be taken right back after logging in.
              </Alert>
            )}

            {error && <Alert variant="error">{error}</Alert>}

            <AuthField
              id="email"
              label="Email address"
              type="email"
              icon={Mail}
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              error={fieldErrors.email}
              required
            />

            <AuthField
              id="password"
              label="Password"
              type="password"
              icon={Lock}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              error={fieldErrors.password}
              required
            />

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: -6 }}>
              <Link
                to="/forgot-password"
                style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--sc-primary)' }}
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="sc-btn sc-btn--brand sc-btn--lg sc-btn--full"
              disabled={submitting}
              style={{ marginTop: 6 }}
            >
              {submitting ? (
                <>
                  <span className="sc-spinner" aria-hidden="true" />
                  <span>Logging in...</span>
                </>
              ) : (
                <>
                  <span>Log in</span>
                  <ArrowRight />
                </>
              )}
            </button>
          </form>

          <p className="sc-auth-switch">
            New to ShareCircle? <Link to="/register">Join with your community code</Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
