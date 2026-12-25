import { Link, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { AppLayout } from '../../components/AppLayout';
import { PropertyForm } from '../../components/host/PropertyForm';
import { Alert } from '../../components/ui/Feedback';
import { useGetMyPropertiesQuery, useGetPropertyQuery } from '../../store/propertyApi';
import { useAppSelector } from '../../store/hooks';
import { usePageTitle } from '../../lib/hooks';

export default function EditListingPage() {
  usePageTitle('Edit listing');
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const userId = useAppSelector((s) => s.auth.user?.id ?? 0);
  const mine = useGetMyPropertiesQuery(userId, { refetchOnMountOrArgChange: true });
  const own = mine.data?.properties.find((p) => String(p.id) === id);
  // Paused and hidden listings have no public page, so amenities are only known for live ones.
  const live = Boolean(own && own.is_active !== false && !own.admin_hidden);
  const details = useGetPropertyQuery(id, { skip: !live, refetchOnMountOrArgChange: true });
  const [ready, setReady] = useState(false);
  if (!ready && details.currentData && !details.isFetching) setReady(true);

  return (
    <AppLayout>
      <div className="mx-auto max-w-3xl">
        <Link to="/owner" className="text-sm font-semibold text-brand">← Dashboard</Link>
        <div className="mt-4">
          {mine.data && !own && <Alert>This is not one of your listings.</Alert>}
          {own && !live && <Alert>Publish this listing before editing it.</Alert>}
          {live && !ready && <div className="skeleton h-96" />}
          {live && ready && details.currentData && <PropertyForm key={id} property={details.currentData.property} onSaved={() => navigate('/owner')} />}
        </div>
      </div>
    </AppLayout>
  );
}
