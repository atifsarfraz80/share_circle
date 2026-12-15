import { Outlet } from 'react-router-dom';
import Footer from './Footer.jsx';
import Navbar from './Navbar.jsx';

export default function Layout() {
  function skipToContent(event) {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  }

  return (
    <div className="sc-shell">
      <a className="skip-link" href="#main-content" onClick={skipToContent}>
        Skip to main content
      </a>
      <Navbar variant="app" />
      <main id="main-content" className="sc-main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
