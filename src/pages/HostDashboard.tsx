import { Link } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { ListingActions } from '../components/host/ListingActions';
import { PropertyGrid } from '../components/property/PropertyCard';
import { primaryButton } from '../components/ui';
import { useAppSelector } from '../store/hooks';
import { useGetMyPropertiesQuery } from '../store/propertyApi';
import { apiError } from '../utils/apiError';

export default function HostDashboard() {
  const user = useAppSelector((s) => s.auth.user);
  const { data, error, isLoading } = useGetMyPropertiesQuery(user?.id ?? 0, { skip: !user });

  return (
    <AppLayout>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-ink">My listings</h1>
        <Link to="/host/new" className={primaryButton}>
          New listing
        </Link>
      </div>
      <div className="mt-6">
        {isLoading && <p className="text-sm text-ink-soft">Loading…</p>}
        {error && <p className="text-sm text-error">{apiError(error, 'Could not load your listings.')}</p>}
        {data?.count === 0 && <p className="text-sm text-ink-soft">No listings yet. Add your first one.</p>}
        {data && <PropertyGrid properties={data.properties} actions={(p) => <ListingActions property={p} />} />}
      </div>
    </AppLayout>
  );
}
