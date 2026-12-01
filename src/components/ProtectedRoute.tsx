import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAppSelector } from '../store/hooks';
import type { Role } from '../types/auth.types';

export function ProtectedRoute({ children, allow }: { children: ReactNode; allow: Role[] }) {
  const user = useAppSelector((s) => s.auth.user);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!allow.includes(user.role)) {
    const fallback = user.role === 'ADMIN' ? '/admin' : user.role === 'HOST' ? '/host' : '/guest';
    return <Navigate to={fallback} replace />;
  }

  return <>{children}</>;
}
