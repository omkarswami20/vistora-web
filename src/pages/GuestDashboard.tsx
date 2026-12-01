import { DashboardShell } from '../components/DashboardShell';
import { useAppSelector } from '../store/hooks';

export default function GuestDashboard() {
  const user = useAppSelector((s) => s.auth.user);
  return (
    <DashboardShell label="Guest">
      <h1 className="font-display text-2xl font-semibold text-ink">Welcome, {user?.name?.split(' ')[0]}</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Your mobile <span className="font-medium text-ink">{user?.mobile}</span> is verified. Property search, booking
        and payments wire in here once those endpoints are connected.
      </p>
    </DashboardShell>
  );
}
