import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { GRID, GridSkeleton, PropertyCard } from '../components/property/PropertyCard';
import { Alert, EmptyState, Modal } from '../components/ui/Feedback';
import { Icon } from '../components/ui/Icon';
import { useGetAmenitiesQuery, useGetPropertiesQuery } from '../store/propertyApi';
import { addDays, today } from '../lib/format';
import { usePageTitle } from '../lib/hooks';
import { apiError } from '../utils/apiError';
import type { SearchArgs } from '../types/property.types';

const PAGE_SIZE = 12;

export default function ExplorePage() {
  usePageTitle('Explore stays');
  // Every filter lives in the URL, so back, refresh and sharing all work.
  const [params, setParams] = useSearchParams();
  const get = (key: string) => params.get(key) ?? '';
  const page = Math.max(1, Math.trunc(Number(get('page'))) || 1);
  const selected = get('amenities') ? get('amenities').split(',') : [];
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [draft, setDraft] = useState({ q: get('q'), check_in: get('check_in'), check_out: get('check_out'), guests: get('guests') });
  const [price, setPrice] = useState({ min: get('min_price'), max: get('max_price') });

  const args: SearchArgs = {
    q: get('q') || undefined,
    check_in: get('check_in') || undefined,
    check_out: get('check_out') || undefined,
    guests: Number(get('guests')) || undefined,
    min_price: Number(get('min_price')) || undefined,
    max_price: Number(get('max_price')) || undefined,
    amenities: get('amenities') || undefined,
    sort: (get('sort') || 'newest') as SearchArgs['sort'],
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };
  const { data, error, isFetching } = useGetPropertiesQuery(args, { refetchOnMountOrArgChange: 30 });
  const amenities = useGetAmenitiesQuery().data?.amenities ?? [];

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    next.delete('page');
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next);
  };
  const search = (e: FormEvent) => {
    e.preventDefault();
    update(draft);
  };
  const clearAll = () => {
    setDraft({ q: '', check_in: '', check_out: '', guests: '' });
    setPrice({ min: '', max: '' });
    setParams({});
  };

  const activeFilters = [get('min_price'), get('max_price'), ...selected].filter(Boolean).length;
  const pages = data ? Math.ceil(data.total / PAGE_SIZE) : 0;
  const stay = get('check_in') && get('check_out') ? `?check_in=${get('check_in')}&check_out=${get('check_out')}` : '';
  const cell = 'flex-1 px-5 py-2.5 text-left text-xs font-bold text-ink';
  const bare = 'block w-full bg-transparent text-sm font-normal text-ink-soft outline-none';

  return (
    <AppLayout wide>
      <section className="relative overflow-hidden bg-forest text-white">
        <div className="absolute -right-24 -top-32 size-96 rounded-full bg-brand/40 blur-3xl" />
        <div className="absolute -bottom-40 left-1/4 size-96 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12">
          <h1 className="max-w-2xl text-4xl font-semibold leading-tight sm:text-6xl">Stays worth the trip</h1>
          <p className="mt-4 max-w-xl text-base text-white/75">Cottages, cabins and city flats from property owners across India. Pick your dates and ask to book.</p>

          <form onSubmit={search} className="mt-8 flex max-w-4xl flex-col divide-line rounded-3xl bg-card p-2 shadow-lift md:flex-row md:items-center md:divide-x md:rounded-full">
            <label className={cell}>
              Where
              <input value={draft.q} onChange={(e) => setDraft({ ...draft, q: e.target.value })} placeholder="City or place name" maxLength={100} className={bare} />
            </label>
            <label className={cell}>
              Check in
              <input type="date" value={draft.check_in} min={today()} onChange={(e) => setDraft({ ...draft, check_in: e.target.value, check_out: draft.check_out > e.target.value ? draft.check_out : addDays(e.target.value || today(), 1) })} className={bare} />
            </label>
            <label className={cell}>
              Check out
              <input type="date" value={draft.check_out} min={addDays(draft.check_in || today(), 1)} onChange={(e) => setDraft({ ...draft, check_out: e.target.value })} className={bare} />
            </label>
            <label className={cell}>
              People
              <input type="number" min={1} max={50} value={draft.guests} onChange={(e) => setDraft({ ...draft, guests: e.target.value })} placeholder="Any" className={bare} />
            </label>
            <button type="submit" className="btn-primary m-1 shrink-0 py-3.5"><Icon name="search" /> Search</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-8 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <button onClick={() => setFiltersOpen(true)} className={`chip flex items-center gap-2 ${activeFilters ? 'chip-on' : ''}`}>
            <Icon name="filter" /> Price and amenities{activeFilters ? ` (${activeFilters})` : ''}
          </button>
          {amenities.slice(0, 4).map((a) => {
            const on = selected.includes(String(a.id));
            return (
              <button key={a.id} aria-pressed={on} onClick={() => update({ amenities: (on ? selected.filter((x) => x !== String(a.id)) : [...selected, String(a.id)]).join(',') })} className={`chip hidden sm:block ${on ? 'chip-on' : ''}`}>
                {a.name}
              </button>
            );
          })}
          <label className="ml-auto flex items-center gap-2 text-sm text-ink-soft">
            Sort
            <select value={get('sort') || 'newest'} onChange={(e) => update({ sort: e.target.value })} className="chip">
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </label>
        </div>

        <div className="mb-5 mt-6 flex items-baseline gap-3">
          <h2 className="text-2xl font-semibold">{data ? `${data.total} ${data.total === 1 ? 'place' : 'places'} to stay` : 'Finding places…'}</h2>
          {[...params.keys()].length > 0 && <button onClick={clearAll} className="text-sm font-semibold text-brand hover:underline">Clear search</button>}
        </div>

        {error && <Alert>{apiError(error, 'Could not load listings.')}</Alert>}
        {!data && isFetching && <GridSkeleton />}
        {data && data.properties.length === 0 && (
          <EmptyState
            title={data.total ? 'That page is empty' : 'No places match'}
            text={data.total ? 'There are fewer results than that.' : 'Try other dates, a wider price range or fewer amenities.'}
            action={<button onClick={data.total ? () => update({}) : clearAll} className="btn-dark">{data.total ? 'Go to the first page' : 'Show everything'}</button>}
          />
        )}
        {data && (
          <div className={`${GRID} ${isFetching ? 'opacity-60' : ''}`}>
            {data.properties.map((p) => <PropertyCard key={p.id} property={p} search={stay} />)}
          </div>
        )}

        {pages > 1 && (
          <nav className="mt-12 flex items-center justify-center gap-4" aria-label="Pages">
            <button className="btn-outline" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</button>
            <span className="text-sm text-ink-soft">Page {page} of {pages}</span>
            <button className="btn-outline" disabled={page >= pages} onClick={() => update({ page: String(page + 1) })}>Next</button>
          </nav>
        )}
      </section>

      {filtersOpen && (
        <Modal title="Filters" onClose={() => setFiltersOpen(false)}>
          <div className="grid grid-cols-2 gap-3">
            <label className="field">Min price<input type="number" min={0} value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} className="input" /></label>
            <label className="field">Max price<input type="number" min={0} value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} className="input" /></label>
          </div>
          <p className="field mt-5">Amenities</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {amenities.map((a) => {
              const on = selected.includes(String(a.id));
              return (
                <button key={a.id} aria-pressed={on} onClick={() => update({ amenities: (on ? selected.filter((x) => x !== String(a.id)) : [...selected, String(a.id)]).join(',') })} className={`chip ${on ? 'chip-on' : ''}`}>
                  {a.name}
                </button>
              );
            })}
          </div>
          <button onClick={() => { update({ min_price: price.min, max_price: price.max }); setFiltersOpen(false); }} className="btn-primary mt-6 w-full">Show places</button>
        </Modal>
      )}
    </AppLayout>
  );
}
