import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useTabLock } from './hooks/useTabLock';
import { TabLockOverlay } from './components/auth/TabLockOverlay';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAppSelector } from './store/hooks';
import RegisterPage from './pages/RegisterPage';
import LoginFlowPage from './pages/LoginFlowPage';
import ExplorePage from './pages/ExplorePage';
import PropertyDetailPage from './pages/PropertyDetailPage';
import TripsPage from './pages/guest/TripsPage';
import TripPage from './pages/TripPage';
import SavedPage from './pages/guest/SavedPage';
import HostDashboard from './pages/HostDashboard';
import NewListingPage from './pages/host/NewListingPage';
import EditListingPage from './pages/host/EditListingPage';
import AdminDashboard from './pages/AdminDashboard';
import NotFoundPage from './pages/NotFoundPage';
import { homeFor } from './utils/apiError';
import type { Role } from './types/auth.types';

const only = (role: Role, page: ReactNode) => <ProtectedRoute allow={[role]}>{page}</ProtectedRoute>;

function AppShell() {
  const user = useAppSelector((s) => s.auth.user);
  const isLocked = useAppSelector((s) => s.auth.isLocked);
  useTabLock();

  // While locked nothing else is rendered, so the page behind cannot be read or clicked.
  if (user && isLocked) return <TabLockOverlay />;

  return (
    <Routes>
      <Route path="/" element={<Navigate to={user ? homeFor(user.role) : '/explore'} replace />} />
      <Route path="/explore" element={<ExplorePage />} />
      <Route path="/properties/:id" element={<PropertyDetailPage />} />
      <Route path="/saved" element={<SavedPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/login" element={<LoginFlowPage />} />
      <Route path="/trips" element={only('MEMBER', <TripsPage />)} />
      <Route path="/trips/:id" element={only('MEMBER', <TripPage />)} />
      <Route path="/owner" element={only('MEMBER', <HostDashboard />)} />
      <Route path="/owner/new" element={only('MEMBER', <NewListingPage />)} />
      <Route path="/owner/properties/:id/edit" element={only('MEMBER', <EditListingPage />)} />
      <Route path="/admin" element={only('ADMIN', <AdminDashboard />)} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
