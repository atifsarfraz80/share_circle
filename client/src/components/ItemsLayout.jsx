import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';

// Temporary header so the item pages can be reached.
// Shaigan's Navbar and layout replace this component.
export default function ItemsLayout() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="items-header">
        <strong className="items-header__brand">ShareCircle</strong>
        <nav className="items-header__nav">
          <NavLink to="/" end>Browse</NavLink>
          <NavLink to="/my-items">My items</NavLink>
          <NavLink to="/items/new">Add item</NavLink>
        </nav>
        <span className="items-header__user">
          {user.name} · {user.community.name}
        </span>
        <button type="button" className="btn btn--ghost" onClick={logout}>
          Log out
        </button>
      </header>
      <main className="items-page">
        <Outlet />
      </main>
    </>
  );
}
