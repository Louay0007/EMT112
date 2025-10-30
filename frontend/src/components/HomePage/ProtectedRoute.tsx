import { Navigate, Outlet } from 'react-router-dom';
import { getAuthToken } from '@/services/api';

interface ProtectedRouteProps {
  requireRole?: 'ADMIN' | 'ORGANIZER' | 'SPEAKER' | 'USER';
  children?: React.ReactNode;
}

function parseJwt(token: string): any {
  try {
    const payload = token.split('.')[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

export default function ProtectedRoute({ requireRole, children }: ProtectedRouteProps) {
  const token = getAuthToken();
  if (!token) return <Navigate to="/auth/login" replace />;
  if (requireRole) {
    const payload = parseJwt(token);
    const role = payload?.role as string | undefined;
    if (!role || role !== requireRole) {
      return <Navigate to="/auth/login" replace />;
    }
  }
  return children ? <>{children}</> : <Outlet />;
}


