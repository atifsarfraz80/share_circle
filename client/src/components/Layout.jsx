import { Outlet } from 'react-router-dom';
import Footer from './Footer.jsx';
import Navbar from './Navbar.jsx';

// Shared frame for every protected page: Navbar + the page + Footer.
// This is the ONLY <main> in the logged-in app; pages render sections inside it.
export default function Layout() {
  function skipToContent(event) {
    event.preventDefault();
    document.getElementById('main-content')?.focus();
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={skipToContent}>
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="items-page app-main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
