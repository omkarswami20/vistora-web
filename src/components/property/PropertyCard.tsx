import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Photo } from './Photo';
import { Icon } from '../ui/Icon';
import { Rating } from '../ui/Stars';
import { formatPrice } from '../../lib/format';
import { useSaved } from '../../lib/hooks';
import type { PropertySummary } from '../../types/property.types';

export function SaveButton({ id, className = '' }: { id: number; className?: string }) {
  const { ids, toggle } = useSaved();
  const saved = ids.includes(id);

  return (
    <button onClick={() => toggle(id)} aria-pressed={saved} aria-label={saved ? 'Remove from saved' : 'Save this place'} className={`grid size-9 place-items-center rounded-full bg-white/90 shadow-soft transition hover:scale-110 ${saved ? 'text-brand' : 'text-ink'} ${className}`}>
      <Icon name="heart" filled={saved} className="size-4.5" />
    </button>
  );
}

export function PropertyCard({ property, footer, search = '' }: { property: PropertySummary; footer?: ReactNode; search?: string }) {
  const hidden = property.admin_hidden;
  const paused = property.is_active === false;
  const off = hidden || paused;

  const body = (
    <>
      <div className="relative overflow-hidden rounded-2xl">
        <Photo url={property.images[0]?.url} label={property.title} className={`aspect-[4/3] w-full transition duration-500 group-hover:scale-105 ${off ? 'grayscale' : ''}`} />
        {off && <span className="absolute left-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">{hidden ? 'Hidden by admin' : 'Paused'}</span>}
      </div>
      <div className="pt-3">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="line-clamp-1 text-lg font-semibold">{property.title}</h3>
          <Rating value={property.rating} count={property.review_count} />
        </div>
        <p className="flex items-center gap-1 text-sm text-ink-soft">
          <Icon name="pin" className="size-3.5 shrink-0" />
          <span className="truncate">{property.location}</span>
          <span aria-hidden="true">·</span>
          <span className="shrink-0">{property.max_guests} guests</span>
        </p>
        <p className="mt-1.5 text-sm"><span className="text-base font-bold">{formatPrice(property.price_per_night)}</span> <span className="text-ink-soft">/ night</span></p>
      </div>
    </>
  );

  return (
    <article className="group relative animate-rise">
      {off ? body : <Link to={`/properties/${property.id}${search}`}>{body}</Link>}
      {!footer && <SaveButton id={property.id} className="absolute right-3 top-3" />}
      {footer}
    </article>
  );
}

export const GRID = 'grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

export function GridSkeleton() {
  return (
    <div className={GRID}>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i}>
          <div className="skeleton aspect-[4/3]" />
          <div className="skeleton mt-3 h-4 w-3/4" />
          <div className="skeleton mt-2 h-3 w-1/2" />
        </div>
      ))}
    </div>
  );
}
