import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  selectAuthStatus,
  selectIsAdmin,
  selectIsAuthenticated,
} from '../../features/auth/authSlice';
import { HttpState } from '../ui/states';
import Spinner from '../ui/Spinner';

function FullPageSpinner() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-brand">
      <Spinner className="h-8 w-8" />
    </div>
  );
}

export function UserRoute() {
  const status = useSelector(selectAuthStatus);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();

  if (status === 'idle' || status === 'loading') return <FullPageSpinner />;
  if (!isAuthenticated)
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function AdminRoute() {
  const status = useSelector(selectAuthStatus);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);

  if (status === 'idle' || status === 'loading') return <FullPageSpinner />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdmin)
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <HttpState status={403} />
      </div>
    );
  return <Outlet />;
}
