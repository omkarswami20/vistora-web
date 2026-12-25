import { useState, type FormEvent } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { Alert } from '../ui/Feedback';
import { useCreateBookingMutation } from '../../store/bookingApi';
import { useGetMyPropertiesQuery } from '../../store/propertyApi';
import { useAppSelector } from '../../store/hooks';
import { addDays, formatDate, formatPrice, nightsBetween, today } from '../../lib/format';
import { apiError } from '../../utils/apiError';
import type { PropertyDetails } from '../../types/property.types';

export function BookingPanel({ property }: { property: PropertyDetails }) {
  const user = useAppSelector((s) => s.auth.user);
  const location = useLocation();
  const [params] = useSearchParams();
  const [checkIn, setCheckIn] = useState(params.get('check_in') ?? '');
  const [checkOut, setCheckOut] = useState(params.get('check_out') ?? '');
  const [guests, setGuests] = useState(1);
  const [createBooking, { isLoading, error, data, reset }] = useCreateBookingMutation();

  const mine = useGetMyPropertiesQuery(user?.id ?? 0, { skip: user?.role !== 'MEMBER' });
  const own = Boolean(mine.data?.properties.some((p) => p.id === property.id));

  const nights = nightsBetween(checkIn, checkOut);
  const booked = property.booked ?? [];
  const clash = nights > 0 && booked.some((b) => b.check_in < checkOut && b.check_out > checkIn);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void createBooking({ property_id: property.id, check_in: checkIn, check_out: checkOut, guests });
  };

  return (
    <aside className="card h-fit p-6 lg:sticky lg:top-24">
      <p><span className="font-display text-3xl font-semibold">{formatPrice(property.price_per_night)}</span> <span className="text-ink-soft">/ night</span></p>

      {data ? (
        <div className="mt-5 space-y-3">
          <Alert tone="success">Request sent. The property owner will confirm or decline it.</Alert>
          <Link to="/trips" className="btn-dark w-full">View my trips</Link>
          <button onClick={() => { reset(); setCheckIn(''); setCheckOut(''); }} className="btn-ghost w-full">Book other dates</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="field">Check in
              <input type="date" required min={today()} value={checkIn} onChange={(e) => { setCheckIn(e.target.value); if (e.target.value >= checkOut) setCheckOut(''); }} className="input" />
            </label>
            <label className="field">Check out
              <input type="date" required min={addDays(checkIn || today(), 1)} max={checkIn ? addDays(checkIn, 30) : undefined} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} className="input" />
            </label>
          </div>
          <label className="field">People
            <select value={guests} onChange={(e) => setGuests(Number(e.target.value))} className="input">
              {Array.from({ length: property.max_guests }, (_, i) => <option key={i} value={i + 1}>{i + 1} {i ? 'people' : 'person'}</option>)}
            </select>
          </label>

          {nights > 0 && !clash && (
            <dl className="space-y-1.5 border-t border-line pt-3 text-sm">
              <div className="flex justify-between text-ink-soft"><dt>{formatPrice(property.price_per_night)} × {nights} {nights > 1 ? 'nights' : 'night'}</dt><dd>{formatPrice(Number(property.price_per_night) * nights)}</dd></div>
              <div className="flex justify-between font-bold"><dt>Total</dt><dd>{formatPrice(Number(property.price_per_night) * nights)}</dd></div>
            </dl>
          )}
          {clash && <Alert>Those dates are already booked.</Alert>}
          {error && <Alert>{apiError(error)}</Alert>}

          {!user ? (
            <Link to="/login" state={{ returnTo: location.pathname + location.search }} className="btn-primary w-full">Log in to book</Link>
          ) : own ? (
            <Link to="/owner" className="btn-outline w-full">This is your place · manage it</Link>
          ) : user.role === 'MEMBER' ? (
            <button type="submit" disabled={isLoading || clash} className="btn-primary w-full py-3">{isLoading ? 'Sending…' : 'Request to book'}</button>
          ) : (
            <p className="rounded-xl bg-paper px-4 py-3 text-center text-sm text-ink-soft">Admin accounts cannot book.</p>
          )}
          <p className="text-center text-xs text-ink-soft">You pay nothing now. Pay after the property owner confirms.</p>
        </form>
      )}

      {booked.length > 0 && (
        <div className="mt-5 border-t border-line pt-4">
          <p className="field">Already booked</p>
          <ul className="mt-2 space-y-1 text-sm text-ink-soft">
            {booked.slice(0, 4).map((b) => <li key={b.check_in}>{formatDate(b.check_in)} to {formatDate(b.check_out)}</li>)}
          </ul>
        </div>
      )}
    </aside>
  );
}
