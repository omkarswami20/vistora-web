import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { Photo } from '../components/property/Photo';
import { formatPrice } from '../utils/format';
import { useGetPropertyQuery } from '../store/propertyApi';
import { apiError } from '../utils/apiError';

export default function PropertyDetailPage() {
  const { id = '' } = useParams();
  const { data, error, isLoading } = useGetPropertyQuery(id);
  const property = data?.property;

  return (
    <AppLayout>
      <Link to="/explore" className="text-sm text-brass-dark hover:underline">
        ← All listings
      </Link>
      {isLoading && <p className="mt-4 text-sm text-ink-soft">Loading…</p>}
      {error && <p className="mt-4 text-sm text-error">{apiError(error, 'Could not load this listing.')}</p>}

      {property && (
        <article className="mt-4">
          <h1 className="font-display text-3xl font-semibold text-ink">{property.title}</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {property.location} · hosted by {property.host_name}
          </p>

          <Photo
            url={property.images[0]?.url}
            label={property.title}
            className="mt-5 aspect-[16/9] w-full rounded-xl"
          />
          {property.images.length > 1 && (
            <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
              {property.images.slice(1).map((image) => (
                <Photo key={image.id} url={image.url} label={property.title} className="aspect-square w-full rounded-lg" />
              ))}
            </div>
          )}

          <div className="mt-8 grid gap-8 md:grid-cols-[2fr_1fr]">
            <div>
              <h2 className="font-display text-lg font-semibold text-ink">About this place</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink-soft">
                {property.description ?? 'The host has not added a description yet.'}
              </p>

              <h2 className="font-display mt-8 text-lg font-semibold text-ink">Amenities</h2>
              {property.amenities.length === 0 ? (
                <p className="mt-2 text-sm text-ink-soft">None listed.</p>
              ) : (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {property.amenities.map((amenity) => (
                    <li key={amenity.id} className="rounded-full border border-line bg-card px-3 py-1 text-sm text-ink-soft">
                      {amenity.name}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <aside className="h-fit rounded-xl border border-line bg-card p-5">
              <p className="text-ink">
                <span className="font-display text-2xl font-semibold">{formatPrice(property.price_per_night)}</span> / night
              </p>
              <p className="mt-1 text-sm text-ink-soft">Up to {property.max_guests} guests</p>
              <p className="mt-4 text-sm text-ink-soft">Booking is not available yet.</p>
            </aside>
          </div>
        </article>
      )}
    </AppLayout>
  );
}
