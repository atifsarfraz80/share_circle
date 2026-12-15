import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  KeyRound,
  Leaf,
  Lock,
  Mail,
  PackageCheck,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useAuth } from '../context/useAuth.js';
import { fieldErrorsFrom } from '../api/client.js';
import AuthField from '../components/AuthField.jsx';
import { BrandMark } from '../components/Icons.jsx';
import { Alert } from '../components/ui/Feedback.jsx';
import '../styles/auth.css';

export default function Register() {
  const { register } = useAuth();
  const reduced = useReducedMotion();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    joinCode: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function validateClient() {
    const nextErrors = {};
    const trimmedName = form.name.trim();
    if (trimmedName.length < 2 || trimmedName.length > 60) {
      nextErrors.name = 'Full name must be between 2 and 60 characters.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    } else if (form.password.length > 72) {
      nextErrors.password = 'Password must be at most 72 characters.';
    }
    if (!form.joinCode.trim()) {
      nextErrors.joinCode = 'Enter your community join code to continue.';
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
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        joinCode: form.joinCode.trim(),
      });
    } catch (err) {
      setError(err.message || 'Could not create your account. Please review the form.');
      setFieldErrors(fieldErrorsFrom(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="sc-auth-layout">
      {/* Left Brand Story Panel */}
      <aside className="sc-auth-aside" aria-label="Join ShareCircle">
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
            <span className="sc-auth-aside__eyebrow">Join Your Circle</span>
            <h2 className="sc-auth-aside__title">
              Start borrowing and sharing inside your community.
            </h2>
            <p className="sc-auth-aside__desc">
              Use your campus, hostel, or society join code to unlock your local catalog. List unused items in seconds or borrow what you need for your next project.
            </p>

            <ul className="sc-auth-points">
              <li>
                <ShieldCheck aria-hidden="true" />
                <span>Join codes keep every listing private to people in your community.</span>
              </li>
              <li>
                <PackageCheck aria-hidden="true" />
                <span>Lend items for free or set a fair daily fee in Rs — you’re always in control.</span>
              </li>
              <li>
                <Leaf aria-hidden="true" />
                <span>Save money, declutter shelves, and make shared resources go further.</span>
              </li>
            </ul>
          </div>

          <p className="sc-auth-aside__quote">
            “Community isn’t just where we live. It’s what we make possible together.”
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
            <h1 className="sc-auth-card__title">Create your account</h1>
            <p className="sc-auth-card__subtitle">
              Join your community circle to start borrowing and lending.
            </p>
          </div>

          <form className="sc-auth-form" onSubmit={handleSubmit} noValidate>
            {error && <Alert variant="error">{error}</Alert>}

            <AuthField
              id="name"
              label="Full name"
              icon={User}
              placeholder="e.g., Ali Khan"
              autoComplete="name"
              maxLength={60}
              value={form.name}
              onChange={handleChange}
              error={fieldErrors.name}
              required
            />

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
              placeholder="At least 8 characters"
              autoComplete="new-password"
              hint="Must be 8 to 72 characters."
              value={form.password}
              onChange={handleChange}
              error={fieldErrors.password}
              required
            />

            <AuthField
              id="joinCode"
              label="Community join code"
              icon={KeyRound}
              placeholder="Enter your community code"
              autoComplete="off"
              hint="Ask your campus, hostel, or society coordinator for your join code (case-insensitive)."
              value={form.joinCode}
              onChange={handleChange}
              error={fieldErrors.joinCode}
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
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create account</span>
                  <ArrowRight />
                </>
              )}
            </button>
          </form>

          <p className="sc-auth-switch">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
