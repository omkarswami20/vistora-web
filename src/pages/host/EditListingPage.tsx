import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { PropertyForm } from '../../components/host/PropertyForm';
import { useGetPropertyQuery } from '../../store/propertyApi';
import { apiError } from '../../utils/apiError';

export default function EditListingPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  // Always refetch: the form copies these values once, so they must not come from an old cache.
  const { currentData, error, isFetching } = useGetPropertyQuery(id, { refetchOnMountOrArgChange: true });
  const [ready, setReady] = useState<string>();
  if (currentData && !isFetching && ready !== id) setReady(id);

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl">
        <Link to="/host" className="text-sm text-brass-dark hover:underline">
          ← My listings
        </Link>
        <div className="mt-4">
          {error && <p className="text-sm text-error">{apiError(error, 'Could not load this listing.')}</p>}
          {!error && ready !== id && <p className="text-sm text-ink-soft">Loading…</p>}
          {ready === id && currentData && (
            // The server refuses the save if this listing belongs to another host.
            <PropertyForm key={id} property={currentData.property} onSaved={() => navigate('/host')} />
          )}
        </div>
      </div>
    </AppLayout>
  );
}
