import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';
import {
  BoxIcon,
  BrandMark,
  CloseIcon,
  GridIcon,
  InboxIcon,
  LogoutIcon,
  MenuIcon,
  PlusIcon,
  SendIcon,
} from './Icons.jsx';

// Labels match the headings of the pages they open.
const NAV_LINKS = [
  { to: '/', label: 'Browse', icon: GridIcon, end: true },
  { to: '/my-items', label: 'My Items', icon: BoxIcon },
  { to: '/requests/mine', label: 'My Requests', icon: SendIcon },
  { to: '/requests/incoming', label: 'Incoming Requests', icon: InboxIcon },
];

function getInitials(name) {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
  return letters || '?';
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const headerRef = useRef(null);
  const toggleRef = useRef(null);

  // The mobile menu is "open" only for the page it was opened on. When the
  // route changes, location.key changes, so the menu closes by itself.
  const [openedAt, setOpenedAt] = useState(null);
  const open = openedAt === location.key;

  const closeMenu = () => setOpenedAt(null);
  const toggleMenu = () => setOpenedAt(open ? null : location.key);

  // While the menu is open, Escape closes it from anywhere on the page.
  // Focus only returns to the menu button if the user was inside the header,
  // so we never pull focus away from somewhere else.
  useEffect(() => {
    if (!open) return undefined;

    function handleKeyDown(event) {
      if (event.key !== 'Escape') return;
      const focusWasInHeader = headerRef.current?.contains(
        document.activeElement,
      );
      setOpenedAt(null);
      if (focusWasInHeader) toggleRef.current?.focus();
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  const name = user?.name ?? '';
  const community = user?.community?.name ?? '';

  return (
    <header className="site-header" ref={headerRef}>
      <div className="site-header__inner">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand__mark">
            <BrandMark />
          </span>
          <span>ShareCircle</span>
        </Link>

        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-label="Main menu"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={toggleMenu}
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>

        <div
          id="site-menu"
          className={`site-header__panel${open ? ' is-open' : ''}`}
        >
          <nav className="site-nav" aria-label="Main">
            <ul className="site-nav__list">
              {NAV_LINKS.map(({ to, label, icon: IconComponent, end }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    className="nav-link"
                    onClick={closeMenu}
                  >
                    <IconComponent />
                    <span>{label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <NavLink to="/items/new" className="nav-cta" onClick={closeMenu}>
            <PlusIcon />
            <span>Add Item</span>
          </NavLink>

          <div className="account">
            <div
              className="user-chip"
              title={community ? `${name}, ${community}` : name}
            >
              <span className="user-chip__avatar" aria-hidden="true">
                {getInitials(name)}
              </span>
              <span className="user-chip__text">
                <span className="user-chip__name">{name}</span>
                {community && (
                  <span className="user-chip__community">{community}</span>
                )}
              </span>
            </div>

            <button type="button" className="logout-btn" onClick={logout}>
              <LogoutIcon />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
