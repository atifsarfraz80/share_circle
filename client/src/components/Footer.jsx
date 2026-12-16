import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';
import { BrandMark } from './Icons.jsx';

export default function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="sc-footer">
      <div className="sc-footer__inner">
        <div>
          <Link to="/" className="sc-brand">
            <span className="sc-brand__mark">
              <BrandMark />
            </span>
            <span>ShareCircle</span>
          </Link>
          <p className="sc-footer__tagline">
            A trusted community sharing platform for campuses, hostels, and neighborhoods. Share what sits idle and borrow what you need.
          </p>
          <p className="sc-footer__quote">
            “Good things are better when they’re shared.”
          </p>
        </div>

        <div>
          <h3 className="sc-footer__heading">Explore</h3>
          <ul className="sc-footer__links">
            <li><Link to="/">Home</Link></li>
            <li><a href="/#how-it-works">How It Works</a></li>
            <li><a href="/#preview">Sample Catalog</a></li>
            <li><a href="/#about">Community Mission</a></li>
            <li><a href="/#faq">FAQ</a></li>
          </ul>
        </div>

        <div>
          <h3 className="sc-footer__heading">Platform</h3>
          <ul className="sc-footer__links">
            {isAuthenticated ? (
              <>
                <li><Link to="/browse">Browse Items</Link></li>
                <li><Link to="/items/new">List an Item</Link></li>
                <li><Link to="/my-items">My Listings</Link></li>
                <li><Link to="/requests/mine">My Requests</Link></li>
                <li><Link to="/requests/incoming">Incoming Requests</Link></li>
              </>
            ) : (
              <>
                <li><Link to="/login">Log in</Link></li>
                <li><Link to="/register">Join a Community</Link></li>
                <li><Link to="/browse">Community Browse</Link></li>
              </>
            )}
          </ul>
        </div>

        <div>
          <h3 className="sc-footer__heading">Contact &amp; Support</h3>
          <ul className="sc-footer__links">
            <li><Link to="/contact">Contact Us</Link></li>
            <li><a href="mailto:bcsf24m523@gmail.com">bcsf24m523@gmail.com</a></li>
            <li><a href="/#how-it-works">Verified Community Codes</a></li>
            <li><a href="/#faq">Borrowing Guidelines</a></li>
          </ul>
        </div>
      </div>

      <div className="sc-footer__bottom">
        <div className="sc-footer__bottom-inner">
          <span>© {new Date().getFullYear()} ShareCircle. Built for community resource sharing.</span>
          <span>Scoped by community · Privacy-first member exchange</span>
        </div>
      </div>
    </footer>
  );
}
