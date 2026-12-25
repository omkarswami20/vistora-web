import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { Photo } from '../components/property/Photo';
import { Chat } from '../components/trip/Chat';
import { ReviewBox } from '../components/trip/ReviewBox';
import { Alert, EmptyState, Modal, StatusBadge } from '../components/ui/Feedback';
import { Icon } from '../components/ui/Icon';
import { useGetTripQuery, usePayMutation } from '../store/bookingApi';
import { useAppSelector } from '../store/hooks';
import { formatDate, formatPrice, nightsBetween, today } from '../lib/format';
import { usePageTitle } from '../lib/hooks';
import { apiError } from '../utils/apiError';
import type { Trip } from '../types/booking.types';

function headline({ booking }: Trip) {
  const days = nightsBetween(today(), booking.check_in);
  const guest = booking.side === 'GUEST';
  if (booking.check_out <= today()) return guest ? 'Hope you had a lovely stay' : `${booking.guest_name}'s stay is complete`;
  if (days <= 0) return guest ? 'You are on your trip' : `${booking.guest_name} is staying now`;
  const when = days === 1 ? 'tomorrow' : `in ${days} days`;
  return guest ? `You're going ${when}!` : `${booking.guest_name} arrives ${when}`;
}

export default function TripPage() {
  usePageTitle('Trip');
  const { id = '' } = useParams();
  const userId = useAppSelector((s) => s.auth.user?.id ?? 0);
  const { currentData: trip, error } = useGetTripQuery({ id, userId }, { pollingInterval: 15000, refetchOnMountOrArgChange: true });
  const [pay, payment] = usePayMutation();
  const [paying, setPaying] = useState(false);

  if (error || !trip) {
    return (
      <AppLayout>
        {error ? <EmptyState title="Trip not found" text="It may belong to another account." action={<Link to="/trips" className="btn-dark">My trips</Link>} /> : <div className="skeleton h-72" />}
      </AppLayout>
    );
  }

  const { booking, guide } = trip;
  const guest = booking.side === 'GUEST';
  const confirmed = booking.status === 'CONFIRMED';
  const ended = booking.check_out <= today();
  const other = guest ? booking.host_name : booking.guest_name;
  const phone = guest ? booking.host_mobile : booking.guest_mobile;
  const steps: [string, boolean][] = [
    ['Requested', true],
    ['Accepted', confirmed],
    ['Paid', booking.paid],
    ['Stayed', confirmed && ended],
    ['Reviewed', Boolean(trip.review)],
  ];

  return (
    <AppLayout>
      <Link to={guest ? '/trips' : '/owner?tab=stays'} className="btn-ghost -ml-3"><Icon name="arrow" /> {guest ? 'My trips' : 'All stays'}</Link>

      <section className="mt-3 grid overflow-hidden rounded-3xl bg-forest text-white md:grid-cols-[1fr_22rem]">
        <div className="p-6 sm:p-10">
          <StatusBadge status={booking.status} />
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl">{confirmed ? headline(trip) : booking.title}</h1>
          <p className="mt-3 text-white/80"><Link to={`/properties/${booking.property_id}`} className="font-semibold underline">{booking.title}</Link> · {booking.location}</p>
          <p className="mt-1 text-white/80">{formatDate(booking.check_in)} to {formatDate(booking.check_out)} · {booking.guests} {booking.guests > 1 ? 'people' : 'person'} · {formatPrice(booking.total_price)}</p>
          {phone && <a href={`tel:${phone}`} className="btn mt-5 bg-white text-ink">Call {other} · {phone}</a>}
        </div>
        <Photo url={booking.image} label={booking.title} className="h-56 w-full md:h-full" />
      </section>

      {confirmed && (
        <ol className="card mt-6 flex overflow-x-auto p-4">
          {steps.map(([label, done]) => (
            <li key={label} className="flex flex-1 flex-col items-center gap-2 text-xs font-semibold">
              <span className={`grid size-8 place-items-center rounded-full ${done ? 'bg-success text-white' : 'border-2 border-line text-line'}`}><Icon name="check" /></span>
              <span className={done ? '' : 'text-ink-soft'}>{label}</span>
            </li>
          ))}
        </ol>
      )}

      {!confirmed ? (
        <div className="mt-6"><EmptyState title={booking.status === 'PENDING' ? 'Waiting for the property owner' : 'This stay is not going ahead'} text={booking.status === 'PENDING' ? 'The arrival guide, chat and payment open once the request is accepted.' : 'Nothing more to do here.'} action={<Link to="/explore" className="btn-primary">Explore stays</Link>} /></div>
      ) : (
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <section className="card p-6">
              <h2 className="text-xl font-semibold">Payment</h2>
              {trip.payment ? (
                <p className="mt-3 flex items-center gap-2 font-semibold text-success"><Icon name="check" className="size-5" /> {formatPrice(trip.payment.amount)} paid · ref {trip.payment.reference}</p>
              ) : guest ? (
                <>
                  <p className="mt-2 text-sm text-ink-soft">{formatPrice(booking.total_price)} is due for this stay.</p>
                  <button onClick={() => setPaying(true)} className="btn-primary mt-4">Pay {formatPrice(booking.total_price)}</button>
                </>
              ) : (
                <p className="mt-2 text-sm text-ink-soft">The tourist has not paid yet.</p>
              )}
            </section>

            <section className="card p-6">
              <h2 className="text-xl font-semibold">Arrival guide</h2>
              {guide ? (
                <dl className="mt-4 space-y-3 text-sm">
                  <div><dt className="field">Address</dt><dd className="mt-1 break-words">{guide.address}</dd><a className="font-semibold text-brand" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(guide.address)}`}>Open in Maps</a></div>
                  <div className="grid grid-cols-2 gap-3"><div><dt className="field">Check-in from</dt><dd className="mt-1">{guide.check_in_time}</dd></div><div><dt className="field">Check-out by</dt><dd className="mt-1">{guide.check_out_time}</dd></div></div>
                  {guide.wifi && <div><dt className="field">Wi-Fi</dt><dd className="mt-1 break-words">{guide.wifi}</dd></div>}
                  {guide.house_rules && <div><dt className="field">House rules</dt><dd className="mt-1 whitespace-pre-line break-words">{guide.house_rules}</dd></div>}
                </dl>
              ) : (
                <p className="mt-2 text-sm text-ink-soft">{guest ? 'The property owner has not written it yet. Ask them in the chat.' : 'Add one from your dashboard: Listings, then Arrival guide.'}</p>
              )}
            </section>
            <ReviewBox trip={trip} />
          </div>
          <Chat bookingId={booking.id} userId={userId} other={other} open={confirmed} />
        </div>
      )}

      {paying && !trip.payment && (
        <Modal title="Pretend payment" onClose={() => setPaying(false)}>
          <p className="text-sm text-ink-soft">This is a demo. <b className="text-ink">No money is taken and no card details are needed.</b></p>
          <p className="my-5 text-center font-display text-4xl font-semibold">{formatPrice(booking.total_price)}</p>
          {payment.error && <Alert>{apiError(payment.error)}</Alert>}
          <button onClick={() => void pay(booking.id)} disabled={payment.isLoading} className="btn-primary mt-2 w-full py-3">{payment.isLoading ? 'Processing…' : 'Confirm pretend payment'}</button>
        </Modal>
      )}
    </AppLayout>
  );
}
