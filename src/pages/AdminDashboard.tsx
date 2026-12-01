import { DashboardShell } from '../components/DashboardShell';
import { useAppSelector } from '../store/hooks';

export default function AdminDashboard() {
  const user = useAppSelector((s) => s.auth.user);
  return (
    <DashboardShell label="Admin">
      <h1 className="font-display text-2xl font-semibold text-ink">Welcome, {user?.name}</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Admin has no MPIN and no tab-lock, per the auth design. Stats, moderation and audit-log views wire in here
        once those endpoints are connected.
      </p>
    </DashboardShell>
  );
}
