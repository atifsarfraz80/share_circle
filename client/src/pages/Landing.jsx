import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  ChevronDown,
  Compass,
  Handshake,
  Info,
  KeyRound,
  Leaf,
  Mail,
  PackagePlus,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/useAuth.js';
import Navbar from '../components/Navbar.jsx';
import Footer from '../components/Footer.jsx';
import { Badge } from '../components/ui/Feedback.jsx';
import { Reveal } from '../components/ui/MotionPrimitives.jsx';
import '../styles/landing.css';

const STEPS = [
  {
    number: '01',
    icon: KeyRound,
    title: 'Join Your Community',
    description:
      'Create an account with your campus, hostel, or neighborhood join code so you only share with verified neighbors.',
  },
  {
    number: '02',
    icon: Search,
    title: 'Discover Useful Items',
    description:
      'Search by keyword or filter by category to see tools, books, electronics, and gear available nearby.',
  },
  {
    number: '03',
    icon: CalendarCheck2,
    title: 'Request Your Dates',
    description:
      'Choose start and end dates and include a short note. The owner reviews availability without double bookings.',
  },
  {
    number: '04',
    icon: Handshake,
    title: 'Borrow, Use & Return',
    description:
      'Coordinate pickup once approved. Owners track collection and return right inside ShareCircle.',
  },
];

const BENEFITS = [
  {
    icon: Wallet,
    title: 'Reduce unnecessary purchases',
    description:
      'Why buy a power drill, projector, or camping tent for one weekend when someone down the hall already owns one?',
    featured: true,
    accent: false,
  },
  {
    icon: Leaf,
    title: 'Give idle items a second life',
    description:
      'Everyday tools, study guides, and kitchen gear spend most of the year in storage. Sharing extends their usefulness and cuts waste.',
    featured: false,
    accent: true,
  },
  {
    icon: ShieldCheck,
    title: 'Scoped to your own community',
    description:
      'Every listing and borrow request is strictly scoped to your community join code — no anonymous strangers, no exposed personal emails.',
    featured: false,
    accent: false,
  },
  {
    icon: RefreshCw,
    title: 'Clear, accountable handoffs',
    description:
      'Built-in request statuses (Pending, Approved, Active, Returned) and date-overlap checks keep both borrowers and owners aligned.',
    featured: true,
    accent: false,
  },
];

// Clearly labeled illustrative catalog examples (NOT live database records).
const SAMPLE_PREVIEW_ITEMS = [
  {
    id: 'sample-drill',
    title: '18V Cordless Drill & Bit Kit',
    category: 'TOOLS',
    categoryLabel: 'Tools',
    condition: 'Good',
    feeLabel: 'Free',
    isFree: true,
    image: '/images/item-drill.jpg',
    description: 'Compact cordless drill with spare battery and 24-piece driver bit case for shelf mounting or repairs.',
  },
  {
    id: 'sample-camera',
    title: 'Mirrorless Camera with 35mm Lens',
    category: 'ELECTRONICS',
    categoryLabel: 'Electronics',
    condition: 'Like new',
    feeLabel: 'Rs 300/day',
    isFree: false,
    image: '/images/item-camera.jpg',
    description: 'Ideal for student event coverage, society showcases, or weekend photography projects.',
  },
  {
    id: 'sample-books',
    title: 'Design & Engineering Textbook Set',
    category: 'BOOKS',
    categoryLabel: 'Books',
    condition: 'Good',
    feeLabel: 'Free',
    isFree: true,
    image: '/images/item-books.jpg',
    description: 'Clean hardcover reference volumes shared between semesters by senior community members.',
  },
  {
    id: 'sample-camping',
    title: '2-Person Tent, Lantern & Flask',
    category: 'SPORTS_OUTDOORS',
    categoryLabel: 'Sports & Outdoors',
    condition: 'Like new',
    feeLabel: 'Rs 250/day',
    isFree: false,
    image: '/images/item-camping.jpg',
    description: 'Lightweight weekend camping bundle ready for northern trips or university hiking clubs.',
  },
  {
    id: 'sample-kitchen',
    title: 'Pour-Over Coffee & Baking Kit',
    category: 'KITCHEN',
    categoryLabel: 'Kitchen',
    condition: 'New',
    feeLabel: 'Free',
    isFree: true,
    image: '/images/item-kitchen.jpg',
    description: 'Gooseneck kettle, ceramic dripper, and prep tools for hosting study nights or small gatherings.',
  },
  {
    id: 'sample-toolkit',
    title: 'Weekend Home & Study Starter Bundle',
    category: 'HOME',
    categoryLabel: 'Home',
    condition: 'Good',
    feeLabel: 'Free',
    isFree: true,
    image: '/images/hero-community.jpg',
    description: 'Everyday repair essentials and lighting shared across apartment floors and student dorms.',
  },
];

const PREVIEW_FILTERS = [
  { value: 'ALL', label: 'All Categories' },
  { value: 'TOOLS', label: 'Tools' },
  { value: 'ELECTRONICS', label: 'Electronics' },
  { value: 'BOOKS', label: 'Books' },
  { value: 'SPORTS_OUTDOORS', label: 'Sports & Outdoors' },
  { value: 'KITCHEN', label: 'Kitchen' },
];

const ILLUSTRATIVE_SCENARIOS = [
  {
    context: 'University Campus',
    badge: 'Illustrative Scenario',
    scenario:
      '“Need a scientific calculator, soldering kit, or reference book for a single semester project? Borrow it from a senior in your campus circle instead of buying new.”',
    role: 'Student Project Borrowing',
  },
  {
    context: 'Residential Society',
    badge: 'Illustrative Scenario',
    scenario:
      '“Mounting frames or fixing a hinge takes twenty minutes. Request a neighbor’s cordless drill for the afternoon and return it before dinner.”',
    role: 'Household Tool Sharing',
  },
  {
    context: 'Hostel Community',
    badge: 'Illustrative Scenario',
    scenario:
      '“Planning a weekend trip or society movie night? Share camping lanterns, flasks, and electronics across trusted hostel mates with clear return dates.”',
    role: 'Shared Weekend Gear',
  },
];

const FAQS = [
  {
    question: 'What is ShareCircle?',
    answer:
      'ShareCircle is a community-scoped borrowing and lending platform. Members of a university, hostel, or residential society list useful items they are willing to share, and neighbors can request to borrow them for specific calendar dates.',
  },
  {
    question: 'Is registration required to browse or request items?',
    answer:
      'Yes. Because every listing belongs to a specific community, you need an account linked to your community’s join code to browse live listings, send requests, or post your own items.',
  },
  {
    question: 'How do I borrow an item?',
    answer:
      'Once signed in, open Browse to search or filter items shared by others in your community. Open an item’s detail page, pick your start and end dates, add an optional note for the owner, and submit your request. You can track its status anytime under My Requests.',
  },
  {
    question: 'How do I list an item of my own?',
    answer:
      'Click "Add Item" in the navigation bar. Enter a title, description, category, item condition, and whether it is free to borrow or carries a daily fee in Rs. You can also include an optional HTTPS image URL. You can edit or deactivate your listing later from My Items.',
  },
  {
    question: 'How do borrowing requests and date approvals work?',
    answer:
      'New requests start as Pending. The item owner can Approve or Decline them in Incoming Requests — and ShareCircle automatically prevents approving dates that overlap with another Approved or Active borrow. Once handed over, the owner marks the item Collected (Active) and later Returned. Borrowers can cancel Pending or Approved requests if plans change.',
  },
  {
    question: 'How does ShareCircle encourage responsible sharing?',
    answer:
      'Access is restricted by community join codes, personal emails of other members are kept private, owners retain full approval control over every request, items with open requests cannot be silently removed, and active borrows past their end date are clearly flagged as Overdue.',
  },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();
  const reduced = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [openFaq, setOpenFaq] = useState(0);

  const visibleSamples =
    activeCategory === 'ALL'
      ? SAMPLE_PREVIEW_ITEMS
      : SAMPLE_PREVIEW_ITEMS.filter((item) => item.category === activeCategory);

  function skipToContent(event) {
    event.preventDefault();
    document.getElementById('landing-main')?.focus();
  }

  return (
    <div id="top" className="sc-shell">
      <a className="skip-link" href="#landing-main" onClick={skipToContent}>
        Skip to main content
      </a>

      <Navbar variant="public" />

      <main id="landing-main" className="sc-landing" tabIndex={-1}>
        {/* ================= HERO ================= */}
        <section className="sc-hero" aria-labelledby="hero-heading">
          <div className="sc-container sc-hero__grid">
            <motion.div
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="sc-eyebrow">
                <Sparkles size={14} aria-hidden="true" />
                <span>Community Resource Sharing</span>
              </span>

              <h1 id="hero-heading" className="sc-hero__title">
                Share More.{' '}
                <span className="sc-hero__title-accent">Waste Less.</span>{' '}
                Live Better.
              </h1>

              <p className="sc-hero__desc">
                Discover practical tools, books, electronics, and everyday essentials shared within your own campus, hostel, or neighborhood. Lend what sits idle, borrow what you need, and make resources go further together.
              </p>

              <div className="sc-hero__actions">
                {isAuthenticated ? (
                  <>
                    <Link to="/browse" className="sc-btn sc-btn--brand sc-btn--lg">
                      <Compass />
                      <span>Explore Items</span>
                    </Link>
                    <Link to="/items/new" className="sc-btn sc-btn--secondary sc-btn--lg">
                      <PackagePlus />
                      <span>List an Item</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <a href="#preview" className="sc-btn sc-btn--brand sc-btn--lg">
                      <span>Explore Items</span>
                      <ArrowRight />
                    </a>
                    <Link to="/register" className="sc-btn sc-btn--secondary sc-btn--lg">
                      <span>Join ShareCircle</span>
                    </Link>
                  </>
                )}
              </div>

              <div className="sc-hero__trust">
                <span className="sc-hero__trust-item">
                  <ShieldCheck aria-hidden="true" />
                  <span>Private community join codes</span>
                </span>
                <span className="sc-hero__trust-item">
                  <CalendarCheck2 aria-hidden="true" />
                  <span>Date-overlap protection</span>
                </span>
                <span className="sc-hero__trust-item">
                  <CheckCircle2 aria-hidden="true" />
                  <span>Free &amp; fair daily sharing</span>
                </span>
              </div>
            </motion.div>

            <motion.div
              className="sc-hero__media"
              initial={reduced ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="sc-hero__frame">
                <img
                  src="/images/hero-community.jpg"
                  alt="Community members exchanging a shared tool case, books, and outdoor gear across a sunlit table"
                  className="sc-hero__img"
                />
                <div className="sc-hero__caption-bar">
                  <div className="sc-hero__caption-text">
                    <span className="sc-hero__caption-dot" aria-hidden="true" />
                    <span>Structured Community Exchange</span>
                  </div>
                  <span className="sc-hero__caption-steps">
                    Request · Approve · Collect · Return
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* ================= HOW IT WORKS ================= */}
        <section id="how-it-works" className="sc-section" aria-labelledby="how-heading">
          <div className="sc-container">
            <Reveal className="sc-section-head">
              <span className="sc-eyebrow">How It Works</span>
              <h2 id="how-heading" className="sc-section-title">
                Borrowing and lending made effortless from first click to return.
              </h2>
              <p className="sc-section-subtitle">
                Every step is transparent so owners stay in control of their belongings and borrowers always know what happens next.
              </p>
            </Reveal>

            <div className="sc-steps-grid">
              {STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.number} delay={index * 0.06}>
                    <article className="sc-step-card">
                      <div className="sc-step-card__top">
                        <div className="sc-step-card__icon" aria-hidden="true">
                          <Icon />
                        </div>
                        <span className="sc-step-card__num">{step.number}</span>
                      </div>
                      <h3 className="sc-step-card__title">{step.title}</h3>
                      <p className="sc-step-card__desc">{step.description}</p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= WHY SHARECIRCLE ================= */}
        <section id="why-sharecircle" className="sc-section sc-section--alt" aria-labelledby="why-heading">
          <div className="sc-container">
            <Reveal className="sc-section-head sc-section-head--center">
              <span className="sc-eyebrow">Why ShareCircle</span>
              <h2 id="why-heading" className="sc-section-title">
                Practical sustainability rooted in everyday community trust.
              </h2>
              <p className="sc-section-subtitle">
                Most things we own are used only a handful of times a year. ShareCircle makes sharing them simple, predictable, and safe.
              </p>
            </Reveal>

            <div className="sc-why-grid">
              {BENEFITS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={idx * 0.06}>
                    <article className={`sc-why-card${item.featured ? ' sc-why-card--featured' : ''}`}>
                      <div
                        className={`sc-why-card__icon${item.accent ? ' sc-why-card__icon--accent' : ''}`}
                        aria-hidden="true"
                      >
                        <Icon />
                      </div>
                      <div>
                        <h3 className="sc-why-card__title">{item.title}</h3>
                        <p className="sc-why-card__desc">{item.description}</p>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= DISCOVERY PREVIEW ================= */}
        <section id="preview" className="sc-section" aria-labelledby="preview-heading">
          <div className="sc-container">
            <Reveal className="sc-section-head">
              <span className="sc-eyebrow sc-eyebrow--accent">Discovery Preview</span>
              <h2 id="preview-heading" className="sc-section-title">
                See the kinds of items communities share every day.
              </h2>
              <p className="sc-section-subtitle">
                From weekend tools and textbooks to cameras and kitchen gear — explore how ShareCircle organizes listings inside your community.
              </p>
            </Reveal>

            <div className="sc-preview-toolbar">
              <div className="sc-pills" role="tablist" aria-label="Filter sample item categories">
                {PREVIEW_FILTERS.map((filter) => (
                  <button
                    key={filter.value}
                    type="button"
                    role="tab"
                    aria-selected={activeCategory === filter.value}
                    className={`sc-pill${activeCategory === filter.value ? ' sc-pill--active' : ''}`}
                    onClick={() => setActiveCategory(filter.value)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <span className="sc-preview-notice" aria-label="Sample preview notice">
                <Info size={14} aria-hidden="true" />
                <span>Illustrative Preview · Sample Items</span>
              </span>
            </div>

            <div className="sc-preview-grid">
              {visibleSamples.map((item) => (
                <article key={item.id} className="sc-item-card">
                  <div className="sc-item-card__media">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="sc-item-card__img"
                      loading="lazy"
                    />
                    <div className="sc-item-card__top-badges">
                      <span className="sc-item-card__cat-pill">{item.categoryLabel}</span>
                      <Badge variant={item.isFree ? 'success' : 'brand'}>
                        {item.isFree ? 'Free' : 'Daily Fee'}
                      </Badge>
                    </div>
                  </div>
                  <div className="sc-item-card__body">
                    <h3 className="sc-item-card__title">{item.title}</h3>
                    <div className="sc-item-card__meta">
                      <span>Condition: {item.condition}</span>
                      <span className="sc-item-card__dot" aria-hidden="true">·</span>
                      <span>Sample listing</span>
                    </div>
                    <p className="sc-preview-card__desc">{item.description}</p>
                    <div className="sc-item-card__footer">
                      <span
                        className={`sc-item-card__fee${item.isFree ? ' sc-item-card__fee--free' : ''}`}
                      >
                        {item.feeLabel}
                      </span>
                      <Link
                        to={isAuthenticated ? '/browse' : '/register'}
                        className="sc-item-card__cta-hint"
                      >
                        <span>{isAuthenticated ? 'Browse live items' : 'Join to borrow'}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <Reveal className="sc-preview-footer-cta">
              <div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: 4 }}>
                  Ready to see real listings inside your community?
                </h3>
                <p style={{ fontSize: '0.925rem', color: 'var(--sc-text-secondary)' }}>
                  Live items are private to each community. Sign in or register with your community join code to browse and request real listings.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {isAuthenticated ? (
                  <Link to="/browse" className="sc-btn sc-btn--primary">
                    <span>Open Live Catalog</span>
                    <ArrowRight />
                  </Link>
                ) : (
                  <>
                    <Link to="/login" className="sc-btn sc-btn--secondary">
                      Log in
                    </Link>
                    <Link to="/register" className="sc-btn sc-btn--primary">
                      <span>Join Your Community</span>
                      <ArrowRight />
                    </Link>
                  </>
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= ABOUT / COMMUNITY MANIFESTO ================= */}
        <section id="about" className="sc-manifesto" aria-labelledby="about-heading">
          <div className="sc-container sc-manifesto__grid">
            <Reveal>
              <span className="sc-manifesto__eyebrow">
                <Users size={14} aria-hidden="true" />
                <span>Our Philosophy</span>
              </span>
              <h2 id="about-heading" className="sc-manifesto__quote">
                “Good things are better when they’re shared.”
              </h2>
              <p className="sc-manifesto__body">
                Walk down any university dorm corridor or residential street and you’ll find dozens of shelves holding useful items waiting for their next project. ShareCircle was designed to turn quiet proximity into practical mutual help — without clutter, awkwardness, or losing track of who borrowed what.
              </p>
            </Reveal>

            <div className="sc-manifesto__cards">
              <Reveal delay={0.08} className="sc-manifesto__card">
                <p className="sc-manifesto__card-quote">
                  “One person’s unused item can be another person’s perfect solution.”
                </p>
                <p className="sc-manifesto__card-note">
                  Listing an item takes under a minute and helps neighbors tackle projects without buying single-use gear.
                </p>
              </Reveal>

              <Reveal delay={0.14} className="sc-manifesto__card">
                <p className="sc-manifesto__card-quote">
                  “Community isn’t just where we live. It’s what we make possible together.”
                </p>
                <p className="sc-manifesto__card-note">
                  Scoped to campuses, hostels, and neighborhoods so trust stays personal and exchanges stay local.
                </p>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ================= ILLUSTRATIVE SCENARIOS ================= */}
        <section className="sc-section sc-section--alt" aria-labelledby="scenarios-heading">
          <div className="sc-container">
            <Reveal className="sc-section-head sc-section-head--center">
              <span className="sc-eyebrow">Community Scenarios</span>
              <h2 id="scenarios-heading" className="sc-section-title">
                Designed for how real communities share.
              </h2>
              <p className="sc-section-subtitle">
                Illustrative examples of everyday exchanges ShareCircle supports across campuses, hostels, and residential societies.
              </p>
            </Reveal>

            <div className="sc-scenarios-grid">
              {ILLUSTRATIVE_SCENARIOS.map((item, idx) => (
                <Reveal key={item.context} delay={idx * 0.06}>
                  <article className="sc-scenario-card">
                    <div className="sc-scenario-card__tag">
                      <Badge variant="brand">{item.context}</Badge>
                    </div>
                    <p className="sc-scenario-card__quote">{item.scenario}</p>
                    <div className="sc-scenario-card__footer">
                      <strong style={{ color: 'var(--sc-text)' }}>{item.role}</strong>
                      <span>{item.badge}</span>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ================= FAQ ================= */}
        <section id="faq" className="sc-section" aria-labelledby="faq-heading">
          <div className="sc-container">
            <Reveal className="sc-section-head sc-section-head--center">
              <span className="sc-eyebrow">Questions &amp; Answers</span>
              <h2 id="faq-heading" className="sc-section-title">
                Everything you need to know before getting started.
              </h2>
              <p className="sc-section-subtitle">
                Clear answers about how accounts, listings, requests, and community privacy work on ShareCircle.
              </p>
            </Reveal>

            <div className="sc-faq-list">
              {FAQS.map((faq, index) => {
                const isOpen = openFaq === index;
                const answerId = `faq-panel-${index}`;
                return (
                  <div
                    key={faq.question}
                    className={`sc-faq-item${isOpen ? ' sc-faq-item--open' : ''}`}
                  >
                    <button
                      type="button"
                      className="sc-faq-trigger"
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    >
                      <span>{faq.question}</span>
                      <ChevronDown aria-hidden="true" />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={answerId}
                          role="region"
                          className="sc-faq-answer"
                          initial={reduced ? false : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={reduced ? undefined : { height: 0, opacity: 0 }}
                          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <div className="sc-faq-answer__inner">{faq.answer}</div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= CONTACT US ================= */}
        <section id="contact" className="sc-section sc-section--alt" aria-labelledby="contact-heading">
          <div className="sc-container">
            <Reveal className="sc-preview-footer-cta" style={{ marginTop: 0 }}>
              <div>
                <span className="sc-eyebrow" style={{ marginBottom: 10 }}>
                  <Mail size={14} aria-hidden="true" />
                  <span>Contact Us</span>
                </span>
                <h2 id="contact-heading" style={{ fontSize: '1.45rem', marginBottom: 6 }}>
                  Have a question or want to onboard your community?
                </h2>
                <p style={{ fontSize: '0.95rem', color: 'var(--sc-text-secondary)', maxWidth: '58ch' }}>
                  Reach our team directly at{' '}
                  <a href="mailto:bcsf24m523@gmail.com" style={{ fontWeight: 700, textDecoration: 'underline' }}>
                    bcsf24m523@gmail.com
                  </a>{' '}
                  for join code requests, support, or campus and society onboarding.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a href="mailto:bcsf24m523@gmail.com" className="sc-btn sc-btn--secondary">
                  <Mail />
                  <span>Email Us</span>
                </a>
                <Link to="/contact" className="sc-btn sc-btn--primary">
                  <span>Open Contact Form</span>
                  <ArrowRight />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className="sc-cta-band" aria-labelledby="final-cta-heading">
          <div className="sc-container">
            <Reveal className="sc-cta-box">
              <div>
                <h2 id="final-cta-heading" className="sc-cta-box__title">
                  Turn idle shelves into a shared community resource.
                </h2>
                <p className="sc-cta-box__desc">
                  Join your community circle in seconds with your join code — start borrowing what you need and sharing what you have.
                </p>
              </div>
              <div className="sc-cta-box__actions">
                {isAuthenticated ? (
                  <Link to="/browse" className="sc-btn sc-btn--light sc-btn--lg">
                    <span>Go to Browse</span>
                    <ArrowRight />
                  </Link>
                ) : (
                  <>
                    <Link to="/register" className="sc-btn sc-btn--light sc-btn--lg">
                      <span>Get Started Free</span>
                      <ArrowRight />
                    </Link>
                    <Link to="/login" className="sc-btn sc-btn--light-outline sc-btn--lg">
                      <span>Log in</span>
                    </Link>
                  </>
                )}
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
