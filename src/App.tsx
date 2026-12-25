import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTabLock } from './hooks/useTabLock';
import { TabLockOverlay } from './components/auth/TabLockOverlay';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAppSelector } from './store/hooks';
import RegisterPage from './pages/RegisterPage';
import LoginFlowPage from './pages/LoginFlowPage';
import ExplorePage from './pages/ExplorePage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import NewListingPage from './pages/host/NewListingPage';
import EditListingPage from './pages/host/EditListingPage';
import { homeFor } from './utils/apiError';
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
        <Route path="/" element={<Navigate to={user ? homeFor(user.role) : '/explore'} replace />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/properties/:id" element={<PropertyDetailPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginFlowPage />} />
        <Route
          path="/host"
          element={
            <ProtectedRoute allow={['HOST']}>
              <HostDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/host/new"
          element={
            <ProtectedRoute allow={['HOST']}>
              <NewListingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/host/properties/:id/edit"
          element={
            <ProtectedRoute allow={['HOST']}>
              <EditListingPage />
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
