import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth.js';

export default function PublicOnlyRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="sc-route-loader" role="status" aria-live="polite">
        <span className="sc-spinner" aria-hidden="true" />
        <span>Checking your session...</span>
      </div>
    );
  }

  if (user) {
    const destination = location.state?.from?.pathname || '/browse';
    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
