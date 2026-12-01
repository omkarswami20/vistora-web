import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTabLock } from './hooks/useTabLock';
import { TabLockOverlay } from './components/auth/TabLockOverlay';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAppSelector } from './store/hooks';
import RegisterPage from './pages/RegisterPage';
import LoginFlowPage from './pages/LoginFlowPage';
import GuestDashboard from './pages/GuestDashboard';
import HostDashboard from './pages/HostDashboard';
import AdminDashboard from './pages/AdminDashboard';

function AppShell() {
  const user = useAppSelector((s) => s.auth.user);
  const isLocked = useAppSelector((s) => s.auth.isLocked);
  useTabLock();

  return (
    <>
      {user && isLocked && <TabLockOverlay />}
      <Routes>
        <Route
          path="/"
          element={
            user
              ? <Navigate to={user.role === 'ADMIN' ? '/admin' : user.role === 'HOST' ? '/host' : '/guest'} replace />
              : <Navigate to="/login" replace />
          }
        />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginFlowPage />} />
        <Route
          path="/guest"
          element={
            <ProtectedRoute allow={['GUEST']}>
              <GuestDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/host"
          element={
            <ProtectedRoute allow={['HOST']}>
              <HostDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allow={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
