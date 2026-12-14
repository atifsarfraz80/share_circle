import { Link } from 'react-router-dom';
import { BrandMark } from './Icons.jsx';

export default function Footer() {
  return (
    <footer className="sc-footer-clean">
      <div className="sc-footer-clean__inner">
        <div className="sc-footer-clean__brand">
          <Link to="/" className="brand">
            <span className="brand__mark"><BrandMark /></span>
            <span>ShareCircle</span>
          </Link>
          <p>Borrow and lend with people in your community.</p>
        </div>

        <div className="sc-footer-clean__copyright">
          © 2026 ShareCircle. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
