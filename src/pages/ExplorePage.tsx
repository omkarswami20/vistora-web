import { useSearchParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { PropertyGrid } from '../components/property/PropertyCard';
import { secondaryButton } from '../components/ui';
import { useGetPropertiesQuery } from '../store/propertyApi';
import { apiError } from '../utils/apiError';

const PAGE_SIZE = 12;

export default function ExplorePage() {
  // The page number lives in the URL, so back/forward and sharing work.
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1);
  const { data, error, isFetching } = useGetPropertiesQuery({
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });

  // The API returns the size of this page, not a total, so "Next" is offered after a full page.
  const hasNext = data?.count === PAGE_SIZE;

  return (
    <AppLayout>
      <h1 className="font-display text-3xl font-semibold text-ink">Find your next stay</h1>
      <p className="mt-1 text-sm text-ink-soft">Newest listings first.</p>

      <div className="mt-6">
        {error && <p className="text-sm text-error">{apiError(error, 'Could not load listings.')}</p>}
        {!data && isFetching && <p className="text-sm text-ink-soft">Loading…</p>}
        {data?.count === 0 && <p className="text-sm text-ink-soft">No listings here yet.</p>}
        {data && <PropertyGrid properties={data.properties} />}
      </div>

      {(page > 1 || hasNext) && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button className={secondaryButton} disabled={page === 1} onClick={() => setParams({ page: String(page - 1) })}>
            Previous
          </button>
          <span className="text-sm text-ink-soft">Page {page}</span>
          <button className={secondaryButton} disabled={!hasNext} onClick={() => setParams({ page: String(page + 1) })}>
            Next
          </button>
        </div>
      )}
    </AppLayout>
  );
}
