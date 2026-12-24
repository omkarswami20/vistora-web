import { DashboardShell } from '../components/DashboardShell';
import { PropertyForm } from '../components/host/PropertyForm';
import { useAppSelector } from '../store/hooks';
import { useGetMyPropertiesQuery } from '../store/propertyApi';

export default function HostDashboard() {
  const user = useAppSelector((s) => s.auth.user);
  const { data, isLoading, isError } = useGetMyPropertiesQuery(user?.id ?? 0, { skip: !user });

  return (
    <DashboardShell label="Host">
      <h1 className="font-display text-2xl font-semibold text-ink">Welcome, {user?.name?.split(' ')[0]}</h1>

      <div className="mt-6">
        <PropertyForm />
      </div>

      <h2 className="font-display mt-10 text-lg font-semibold text-ink">Your listings</h2>
      {isLoading && <p className="mt-2 text-sm text-ink-soft">Loading…</p>}
      {isError && <p className="mt-2 text-sm text-error">Could not load your listings.</p>}
      {data?.count === 0 && <p className="mt-2 text-sm text-ink-soft">No listings yet.</p>}
      <ul className="mt-3 space-y-3">
        {data?.properties.map((p) => (
          <li key={p.id} className="rounded-xl border border-line bg-card p-4">
            <div className="font-medium text-ink">{p.title}</div>
            <div className="text-sm text-ink-soft">
              {p.location} · ₹{p.price_per_night} per night · up to {p.max_guests} guests
            </div>
            {p.description && <p className="mt-2 text-sm text-ink-soft">{p.description}</p>}
          </li>
        ))}
      </ul>
    </DashboardShell>
  );
}
