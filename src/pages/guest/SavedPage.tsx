import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/AppLayout';
import { GRID, PropertyCard } from '../../components/property/PropertyCard';
import { EmptyState } from '../../components/ui/Feedback';
import { useGetPropertyQuery } from '../../store/propertyApi';
import { useSaved, usePageTitle } from '../../lib/hooks';

function SavedCard({ id }: { id: number }) {
  const { data, isError } = useGetPropertyQuery(String(id));
  const { toggle } = useSaved();

  if (isError) {
    return (
      <div className="card flex flex-col items-center justify-center p-6 text-center text-sm text-ink-soft">
        This place is no longer available.
        <button onClick={() => toggle(id)} className="btn-outline btn-sm mt-3">Remove</button>
      </div>
    );
  }
  return data ? <PropertyCard property={data.property} /> : <div className="skeleton aspect-[4/3]" />;
}

export default function SavedPage() {
  usePageTitle('Saved places');
  const { ids } = useSaved();

  return (
    <AppLayout>
      <h1 className="text-3xl font-semibold">Saved places</h1>
      <p className="mt-1 text-sm text-ink-soft">Saved in this browser.</p>
      <div className="mt-8">
        {ids.length === 0 ? (
          <EmptyState title="Nothing saved yet" text="Tap the heart on any place to keep it here." action={<Link to="/explore" className="btn-primary">Explore stays</Link>} />
        ) : (
          <div className={GRID}>{ids.map((id) => <SavedCard key={id} id={id} />)}</div>
        )}
      </div>
    </AppLayout>
  );
}
