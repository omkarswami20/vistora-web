import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { BookingList } from '../components/BookingList';
import { GRID, GridSkeleton, PropertyCard } from '../components/property/PropertyCard';
import { ListingActions } from '../components/host/ListingActions';
import { Alert, EmptyState, Stat, Tabs } from '../components/ui/Feedback';
import { useAppSelector } from '../store/hooks';
import { useGetMyPropertiesQuery } from '../store/propertyApi';
import { useGetBookingsQuery } from '../store/bookingApi';
import { formatPrice, today } from '../lib/format';
import { usePageTitle } from '../lib/hooks';
import { apiError } from '../utils/apiError';

type Tab = 'listings' | 'requests' | 'stays';

export default function HostDashboard() {
  usePageTitle('Property owner');
  const user = useAppSelector((s) => s.auth.user);
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') ?? 'listings') as Tab;
  const [find, setFind] = useState('');
  const listings = useGetMyPropertiesQuery(user?.id ?? 0, { skip: !user, refetchOnMountOrArgChange: true });
  const bookings = useGetBookingsQuery({ userId: user?.id ?? 0, as: 'host' }, { skip: !user, pollingInterval: 30000, refetchOnMountOrArgChange: true });

  const all = bookings.data?.bookings ?? [];
  const requests = all.filter((b) => b.status === 'PENDING' && b.check_in >= today());
  const others = all.filter((b) => !requests.includes(b));
  const confirmed = all.filter((b) => b.status === 'CONFIRMED');
  const shown = (listings.data?.properties ?? []).filter((p) => `${p.title} ${p.location}`.toLowerCase().includes(find.toLowerCase()));
  const error = listings.error ?? bookings.error;

  return (
    <AppLayout>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-brand">Property owner dashboard</p>
          <h1 className="text-3xl font-semibold">Welcome back, {user?.name.split(' ')[0]}</h1>
        </div>
        <Link to="/owner/new" className="btn-primary">+ New listing</Link>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Listings" value={listings.data?.count ?? '–'} />
        <Stat label="New requests" value={requests.length} />
        <Stat label="Confirmed stays" value={confirmed.length} />
        <Stat label="Booked value" value={formatPrice(confirmed.reduce((sum, b) => sum + Number(b.total_price), 0))} />
      </div>

      <div className="mt-10">
        <Tabs<Tab> tabs={[['listings', 'Listings'], ['requests', `Requests${requests.length ? ` (${requests.length})` : ''}`], ['stays', 'All stays']]} value={tab} onChange={(next) => setParams({ tab: next })} />
      </div>

      <div className="mt-6">
        {error && <Alert>{apiError(error)}</Alert>}
        {tab === 'listings' && (
          <>
            {listings.isLoading && <GridSkeleton />}
            {listings.data?.count === 0 && <EmptyState title="List your first place" text="Add photos, set a price and let AI draft the description." action={<Link to="/owner/new" className="btn-primary">Create a listing</Link>} />}
            {(listings.data?.count ?? 0) > 4 && <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search your listings" aria-label="Search your listings" className="input mb-6 max-w-sm" />}
            <div className={GRID}>
              {shown.map((p) => <PropertyCard key={p.id} property={p} footer={<ListingActions property={p} />} />)}
            </div>
          </>
        )}
        {tab === 'requests' && (requests.length ? <BookingList bookings={requests} as="HOST" /> : <EmptyState title="No requests waiting" text="New booking requests appear here for you to accept or decline." />)}
        {tab === 'stays' && (others.length ? <BookingList bookings={others} as="HOST" /> : <EmptyState title="No stays yet" text="Accepted, declined and cancelled bookings appear here." />)}
      </div>
    </AppLayout>
  );
}
