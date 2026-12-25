import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { Photo } from './Photo';
import { formatPrice } from '../../utils/format';
import type { PropertySummary } from '../../types/property.types';

export function PropertyCard({ property }: { property: PropertySummary }) {
  const hidden = property.is_active === false;
  const body = (
    <>
      <Photo url={property.images[0]?.url} label={property.title} className="aspect-[4/3] w-full" />
      <div className="p-4">
        <h3 className="truncate font-medium text-ink">{property.title}</h3>
        <p className="truncate text-sm text-ink-soft">
          {property.location} · up to {property.max_guests} guests
        </p>
        <p className="mt-2 text-sm text-ink">
          <span className="font-semibold">{formatPrice(property.price_per_night)}</span> / night
        </p>
        {hidden && <p className="mt-1 text-xs font-medium text-error">Inactive</p>}
      </div>
    </>
  );
  const frame = 'block overflow-hidden rounded-xl border border-line bg-card';

  // The public detail page returns 404 for inactive listings, so do not link to it.
  return hidden ? (
    <div className={frame}>{body}</div>
  ) : (
    <Link to={`/properties/${property.id}`} className={`${frame} transition hover:-translate-y-0.5 hover:shadow-md`}>
      {body}
    </Link>
  );
}

export function PropertyGrid({
  properties,
  actions,
}: {
  properties: PropertySummary[];
  actions?: (property: PropertySummary) => ReactNode;
}) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {properties.map((property) => (
        <div key={property.id}>
          <PropertyCard property={property} />
          {actions?.(property)}
        </div>
      ))}
    </div>
  );
}
