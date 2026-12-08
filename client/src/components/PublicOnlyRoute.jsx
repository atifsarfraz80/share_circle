import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';

// Login and register pages. A logged-in user is sent to the page they came from, or home.
export default function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p className="auth-status">Loading...</p>;
  if (user) return <Navigate to={location.state?.from?.pathname || '/'} replace />;

  return <Outlet />;
}
