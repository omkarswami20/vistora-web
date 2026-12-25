import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Photo } from './property/Photo';
import { Alert, Confirm, StatusBadge } from './ui/Feedback';
import { useActOnBookingMutation } from '../store/bookingApi';
import { formatDate, formatPrice, nightsBetween, today } from '../lib/format';
import { apiError } from '../utils/apiError';
import type { Booking } from '../types/booking.types';

export function BookingList({ bookings, as }: { bookings: Booking[]; as: 'GUEST' | 'HOST' }) {
  const [act, { isLoading, error }] = useActOnBookingMutation();
  const [cancelling, setCancelling] = useState<Booking | null>(null);

  return (
    <div className="space-y-4">
      {error && <Alert>{apiError(error)}</Alert>}
      {bookings.map((b) => {
        const open = (b.status === 'PENDING' || b.status === 'CONFIRMED') && b.check_in >= today();
        const phone = as === 'GUEST' ? b.host_mobile : b.guest_mobile;
        const nights = nightsBetween(b.check_in, b.check_out);
        return (
          <article key={b.id} className="card flex flex-col gap-4 p-4 sm:flex-row">
            <Photo url={b.image} label={b.title} className="h-36 w-full shrink-0 rounded-xl sm:w-48" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={b.status} />
                {b.status === 'CONFIRMED' && <span className={`text-xs font-semibold ${b.paid ? 'text-success' : 'text-brand'}`}>{b.paid ? 'Paid' : 'Payment due'}</span>}
                <span className="text-xs text-ink-soft">Booking #{b.id}</span>
              </div>
              <h3 className="mt-2 truncate text-lg font-semibold"><Link to={`/properties/${b.property_id}`} className="hover:underline">{b.title}</Link></h3>
              <p className="text-sm text-ink-soft">{formatDate(b.check_in)} to {formatDate(b.check_out)} · {nights} {nights > 1 ? 'nights' : 'night'} · {b.guests} {b.guests > 1 ? 'people' : 'person'}</p>
              <p className="mt-1 text-sm">{as === 'GUEST' ? `Property owner: ${b.host_name}` : `Tourist: ${b.guest_name}`}{phone && <> · <a href={`tel:${phone}`} className="font-semibold text-brand">{phone}</a></>}</p>
            </div>
            <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
              <p className="font-display text-xl font-semibold">{formatPrice(b.total_price)}</p>
              <div className="flex flex-wrap justify-end gap-2">
                {b.status === 'CONFIRMED' && (
                  <Link to={`/trips/${b.id}`} className="btn-dark btn-sm">
                    {as === 'GUEST' && b.check_out <= today() ? 'Rate your stay' : 'Open trip'}
                  </Link>
                )}
                {as === 'HOST' && b.status === 'PENDING' && open && (
                  <>
                    <button disabled={isLoading} onClick={() => void act({ id: b.id, action: 'confirm' })} className="btn-primary btn-sm">Accept</button>
                    <button disabled={isLoading} onClick={() => void act({ id: b.id, action: 'reject' })} className="btn-outline btn-sm">Decline</button>
                  </>
                )}
                {open && (as === 'GUEST' || b.status === 'CONFIRMED') && <button onClick={() => setCancelling(b)} className="btn-ghost btn-sm">Cancel stay</button>}
              </div>
            </div>
          </article>
        );
      })}

      {cancelling && (
        <Confirm
          title="Cancel this stay?"
          message={`${cancelling.title}, ${formatDate(cancelling.check_in)}. The dates become free for other tourists.`}
          action="Cancel stay"
          busy={isLoading}
          onClose={() => setCancelling(null)}
          onConfirm={() => void act({ id: cancelling.id, action: 'cancel' }).then(() => setCancelling(null))}
        />
      )}
    </div>
  );
}
