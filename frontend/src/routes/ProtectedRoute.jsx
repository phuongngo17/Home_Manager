import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { getAuthToken } from '../api/axiosClient';

export default function ProtectedRoute() {
  const location = useLocation();
  const token = getAuthToken();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
