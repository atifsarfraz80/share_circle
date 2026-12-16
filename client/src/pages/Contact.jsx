import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  Copy,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/useAuth.js';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { Alert, Badge } from '../components/ui/Feedback.jsx';
import { PageEntrance } from '../components/ui/MotionPrimitives.jsx';

const SUPPORT_EMAIL = 'bcsf24m523@gmail.com';

const TOPICS = [
  'Community Join Code Request',
  'Account or Password Help',
  'Report an Issue or Bug',
  'Campus / Society Onboarding',
  'General Feedback',
];

export default function Contact() {
  const { isAuthenticated, user } = useAuth();
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [sentNotice, setSentNotice] = useState(false);

  async function handleCopyEmail() {
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable; mailto link remains clickable
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!name.trim() || !message.trim()) {
      setFormError('Please enter your name and message before opening your email draft.');
      return;
    }

    const subject = encodeURIComponent(`[ShareCircle] ${topic} — ${name.trim()}`);
    const body = encodeURIComponent(
      `Hi ShareCircle Team,\n\nName: ${name.trim()}\nTopic: ${topic}\n\nMessage:\n${message.trim()}\n`,
    );

    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
    setSentNotice(true);
  }

  return (
    <div className="sc-shell">
      <Navbar variant={isAuthenticated ? 'app' : 'public'} />

      <main id="main-content" className="sc-main" tabIndex={-1}>
        <PageEntrance>
          <nav className="sc-breadcrumb" aria-label="Breadcrumb">
            <Link to={isAuthenticated ? '/browse' : '/'}>
              <ArrowLeft aria-hidden="true" />
              <span>{isAuthenticated ? 'Back to Browse' : 'Back to Home'}</span>
            </Link>
          </nav>

          <div className="sc-page-head">
            <div>
              <div className="sc-page-head__eyebrow">
                <MessageSquare size={14} aria-hidden="true" />
                <span>Support &amp; Community Inquiries</span>
              </div>
              <h1 className="sc-page-head__title">Contact ShareCircle</h1>
              <p className="sc-page-head__subtitle">
                Questions about setting up a new campus, hostel, or society join code, reporting a bug, or sharing feedback? Reach out directly to our team.
              </p>
            </div>
          </div>

          <div className="sc-form-layout">
            {/* Interactive Email Draft Form */}
            <form className="sc-form-card" onSubmit={handleSubmit} noValidate>
              <div className="sc-form-section">
                <div className="sc-form-section__head">
                  <h2 className="sc-form-section__title">Send us a message</h2>
                  <p className="sc-form-section__desc">
                    Fill out the quick form below to open a pre-addressed email to{' '}
                    <strong>{SUPPORT_EMAIL}</strong> in your mail client.
                  </p>
                </div>

                {formError && <Alert variant="error">{formError}</Alert>}

                {sentNotice && (
                  <Alert variant="success" title="Email draft opened">
                    Your default mail app should open with a draft addressed to{' '}
                    <strong>{SUPPORT_EMAIL}</strong>. You can also copy the address on the right to email us directly.
                  </Alert>
                )}

                <div className="sc-form-grid-2">
                  <div className="sc-field">
                    <label className="sc-field__label" htmlFor="contact-name">
                      Your name
                    </label>
                    <input
                      id="contact-name"
                      className="sc-input"
                      placeholder="e.g., Ali Khan"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="sc-field">
                    <label className="sc-field__label" htmlFor="contact-topic">
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      className="sc-select"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                    >
                      {TOPICS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="sc-field">
                  <label className="sc-field__label" htmlFor="contact-message">
                    How can we help?
                  </label>
                  <textarea
                    id="contact-message"
                    className="sc-textarea"
                    rows={5}
                    placeholder="Tell us about your community, question, or issue..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="sc-form-footer">
                <a href={`mailto:${SUPPORT_EMAIL}`} className="sc-btn sc-btn--secondary">
                  <Mail />
                  <span>Open Email Directly</span>
                </a>
                <button type="submit" className="sc-btn sc-btn--brand">
                  <Send />
                  <span>Compose Message</span>
                </button>
              </div>
            </form>

            {/* Direct Contact Details Sidebar */}
            <aside className="sc-tips-card" aria-label="Direct contact details">
              <Badge variant="brand">Direct Email</Badge>
              <h3 className="sc-tips-card__title" style={{ marginTop: 4 }}>
                <Mail aria-hidden="true" />
                <span>Reach our team</span>
              </h3>

              <div
                style={{
                  padding: '14px',
                  borderRadius: 'var(--sc-radius-md)',
                  background: 'var(--sc-primary-tint)',
                  border: '1px solid var(--sc-primary-tint-strong)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  style={{
                    fontWeight: 700,
                    fontSize: '0.95rem',
                    color: 'var(--sc-primary)',
                    wordBreak: 'break-all',
                  }}
                >
                  {SUPPORT_EMAIL}
                </a>
                <button
                  type="button"
                  className="sc-btn sc-btn--secondary sc-btn--sm sc-btn--full"
                  onClick={handleCopyEmail}
                >
                  {copied ? <Check /> : <Copy />}
                  <span>{copied ? 'Copied to clipboard' : 'Copy email address'}</span>
                </button>
              </div>

              <ul className="sc-tips-list">
                <li>
                  <Users aria-hidden="true" />
                  <span>Want ShareCircle for your university, hostel, or society? Email us to generate a dedicated join code.</span>
                </li>
                <li>
                  <ShieldCheck aria-hidden="true" />
                  <span>Need help recovering an account or reporting misuse? Include your registered email and community name.</span>
                </li>
              </ul>
            </aside>
          </div>
        </PageEntrance>
      </main>

      <Footer />
    </div>
  );
}
