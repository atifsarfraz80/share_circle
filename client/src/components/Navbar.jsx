import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Compass,
  Inbox,
  LogOut,
  Menu,
  Package,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth.js';
import { BrandMark } from './Icons.jsx';

const APP_LINKS = [
  { to: '/browse', label: 'Browse', icon: Compass },
  { to: '/my-items', label: 'My Items', icon: Package },
  { to: '/requests/mine', label: 'My Requests', icon: Send },
  { to: '/requests/incoming', label: 'Incoming', icon: Inbox },
];

const PUBLIC_LINKS = [
  { href: '/#top', label: 'Home' },
  { href: '/#how-it-works', label: 'How It Works' },
  { href: '/#preview', label: 'Explore' },
  { href: '/#about', label: 'About' },
  { href: '/#faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

function getInitials(name = '') {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
  return letters || '?';
}

export default function Navbar({ variant = 'app' }) {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const headerRef = useRef(null);
  const toggleRef = useRef(null);

  const [openedAt, setOpenedAt] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const open = openedAt === location.key;
  const closeMenu = () => setOpenedAt(null);
  const toggleMenu = () => setOpenedAt(open ? null : location.key);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;

    function handleKeyDown(event) {
      if (event.key !== 'Escape') return;
      const focusWasInHeader = headerRef.current?.contains(document.activeElement);
      setOpenedAt(null);
      if (focusWasInHeader) toggleRef.current?.focus();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  function handleLogout() {
    closeMenu();
    logout();
    navigate('/', { replace: true });
  }

  const isPublic = variant === 'public';
  const name = user?.name ?? '';
  const community = user?.community?.name ?? '';

  return (
    <header
      ref={headerRef}
      className={`sc-header${scrolled ? ' sc-header--scrolled' : ''}`}
    >
      <div className="sc-header__inner">
        <Link to="/" className="sc-brand" onClick={closeMenu}>
          <span className="sc-brand__mark">
            <BrandMark />
          </span>
          <span>ShareCircle</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="sc-nav" aria-label={isPublic ? 'Primary' : 'Application'}>
          {isPublic
            ? PUBLIC_LINKS.map((item) =>
                item.to ? (
                  <NavLink key={item.to} to={item.to} className="sc-nav__link">
                    <span>{item.label}</span>
                  </NavLink>
                ) : (
                  <a key={item.href} href={item.href} className="sc-nav__link">
                    <span>{item.label}</span>
                  </a>
                ),
              )
            : APP_LINKS.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} className="sc-nav__link">
                  <Icon aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
        </nav>

        {/* Desktop Right Side */}
        <div className="sc-header__right">
          {isPublic ? (
            isAuthenticated ? (
              <>
                <Link to="/browse" className="sc-btn sc-btn--primary sc-btn--sm">
                  <span>Open Browse</span>
                  <ArrowRight />
                </Link>
                <div className="sc-account">
                  <div className="sc-user-chip" title={community ? `${name} · ${community}` : name}>
                    <span className="sc-user-chip__avatar" aria-hidden="true">
                      {getInitials(name)}
                    </span>
                    <span className="sc-user-chip__info">
                      <span className="sc-user-chip__name">{name}</span>
                      {community && <span className="sc-user-chip__community">{community}</span>}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="sc-btn sc-btn--secondary sc-btn--sm"
                    onClick={handleLogout}
                  >
                    <LogOut />
                    <span>Log out</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="sc-btn sc-btn--ghost sc-btn--sm">
                  Log in
                </Link>
                <Link to="/register" className="sc-btn sc-btn--brand sc-btn--sm">
                  <span>Get Started</span>
                  <ArrowRight />
                </Link>
              </>
            )
          ) : (
            <>
              <NavLink to="/items/new" className="sc-btn sc-btn--primary sc-btn--sm">
                <Plus />
                <span>Add Item</span>
              </NavLink>

              <div className="sc-account">
                <div className="sc-user-chip" title={community ? `${name} · ${community}` : name}>
                  <span className="sc-user-chip__avatar" aria-hidden="true">
                    {getInitials(name)}
                  </span>
                  <span className="sc-user-chip__info">
                    <span className="sc-user-chip__name">{name}</span>
                    {community && <span className="sc-user-chip__community">{community}</span>}
                  </span>
                </div>

                <button
                  type="button"
                  className="sc-btn sc-btn--secondary sc-btn--sm"
                  onClick={handleLogout}
                >
                  <LogOut />
                  <span>Log out</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          ref={toggleRef}
          type="button"
          className="sc-menu-btn"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          aria-controls="sc-mobile-menu"
          onClick={toggleMenu}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Collapsible Drawer */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="sc-mobile-menu"
            className="sc-mobile-panel"
            initial={reduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduced ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="sc-mobile-panel__inner">
              <nav className="sc-mobile-nav" aria-label="Mobile navigation">
                {isPublic
                  ? PUBLIC_LINKS.map((item) =>
                      item.to ? (
                        <NavLink
                          key={item.to}
                          to={item.to}
                          className="sc-nav__link"
                          onClick={closeMenu}
                        >
                          <span>{item.label}</span>
                        </NavLink>
                      ) : (
                        <a
                          key={item.href}
                          href={item.href}
                          className="sc-nav__link"
                          onClick={closeMenu}
                        >
                          <span>{item.label}</span>
                        </a>
                      ),
                    )
                  : APP_LINKS.map(({ to, label, icon: Icon }) => (
                      <NavLink
                        key={to}
                        to={to}
                        className="sc-nav__link"
                        onClick={closeMenu}
                      >
                        <Icon aria-hidden="true" />
                        <span>{label}</span>
                      </NavLink>
                    ))}
              </nav>

              <div className="sc-mobile-panel__actions">
                {isPublic && !isAuthenticated ? (
                  <>
                    <Link
                      to="/register"
                      className="sc-btn sc-btn--brand sc-btn--full"
                      onClick={closeMenu}
                    >
                      <span>Get Started</span>
                      <ArrowRight />
                    </Link>
                    <Link
                      to="/login"
                      className="sc-btn sc-btn--secondary sc-btn--full"
                      onClick={closeMenu}
                    >
                      Log in
                    </Link>
                  </>
                ) : (
                  <>
                    {isPublic ? (
                      <Link
                        to="/browse"
                        className="sc-btn sc-btn--primary sc-btn--full"
                        onClick={closeMenu}
                      >
                        <span>Open Browse</span>
                        <ArrowRight />
                      </Link>
                    ) : (
                      <Link
                        to="/items/new"
                        className="sc-btn sc-btn--primary sc-btn--full"
                        onClick={closeMenu}
                      >
                        <Plus />
                        <span>Add Item</span>
                      </Link>
                    )}

                    <div className="sc-mobile-panel__user">
                      <div className="sc-user-chip">
                        <span className="sc-user-chip__avatar" aria-hidden="true">
                          {getInitials(name)}
                        </span>
                        <span className="sc-user-chip__info">
                          <span className="sc-user-chip__name">{name}</span>
                          {community && <span className="sc-user-chip__community">{community}</span>}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="sc-btn sc-btn--secondary sc-btn--sm"
                        onClick={handleLogout}
                      >
                        <LogOut />
                        <span>Log out</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
