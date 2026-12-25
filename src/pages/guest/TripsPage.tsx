import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { BookingList } from '../../components/BookingList';
import { Alert, EmptyState, Tabs } from '../../components/ui/Feedback';
import { useGetBookingsQuery } from '../../store/bookingApi';
import { useAppSelector } from '../../store/hooks';
import { today } from '../../lib/format';
import { usePageTitle } from '../../lib/hooks';
import { apiError } from '../../utils/apiError';

type Tab = 'upcoming' | 'history';

export default function TripsPage() {
  usePageTitle('My trips');
  const user = useAppSelector((s) => s.auth.user);
  const [tab, setTab] = useState<Tab>('upcoming');
  const { data, error, isLoading } = useGetBookingsQuery({ userId: user?.id ?? 0, as: 'guest' }, { pollingInterval: 30000, refetchOnMountOrArgChange: true });
  const upcoming = (b: { status: string; check_out: string }) => (b.status === 'PENDING' || b.status === 'CONFIRMED') && b.check_out >= today();
  const shown = (data?.bookings ?? []).filter((b) => upcoming(b) === (tab === 'upcoming'));

  return (
    <AppLayout>
      <h1 className="text-3xl font-semibold">My trips</h1>
      <div className="mt-6"><Tabs<Tab> tabs={[['upcoming', 'Upcoming'], ['history', 'Past and cancelled']]} value={tab} onChange={setTab} /></div>
      <div className="mt-6">
        {error && <Alert>{apiError(error)}</Alert>}
        {isLoading && <div className="skeleton h-40" />}
        {data && shown.length === 0 && <EmptyState title={tab === 'upcoming' ? 'No trips yet' : 'Nothing here'} text={tab === 'upcoming' ? 'When you request a stay it shows up here.' : 'Finished and cancelled stays appear here.'} action={<Link to="/explore" className="btn-primary">Find a place</Link>} />}
        <BookingList bookings={shown} as="GUEST" />
      </div>
    </AppLayout>
  );
}
