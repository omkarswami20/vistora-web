import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { BookingPanel } from '../components/property/BookingPanel';
import { Photo } from '../components/property/Photo';
import { SaveButton } from '../components/property/PropertyCard';
import { EmptyState, Modal } from '../components/ui/Feedback';
import { Icon } from '../components/ui/Icon';
import { Rating, Stars } from '../components/ui/Stars';
import { useGetPropertyQuery } from '../store/propertyApi';
import { usePageTitle } from '../lib/hooks';
import { formatDate } from '../lib/format';

export default function PropertyDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { currentData, error, isFetching } = useGetPropertyQuery(id, { refetchOnMountOrArgChange: true });
  const property = currentData?.property;
  const [viewing, setViewing] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  usePageTitle(property?.title ?? 'Stay');

  const share = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (error && !isFetching) {
    return (
      <AppLayout>
        <EmptyState title="This place is not available" text="The link may be wrong, or the owner has taken the listing down." action={<Link to="/explore" className="btn-dark">Explore other stays</Link>} />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <button onClick={() => (window.history.length > 2 ? navigate(-1) : navigate('/explore'))} className="btn-ghost -ml-3">
        <Icon name="arrow" /> Back
      </button>

      {!property ? (
        <div className="mt-3 space-y-4"><div className="skeleton h-10 w-2/3" /><div className="skeleton h-96" /></div>
      ) : (
        <article className="mt-3 animate-rise">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-3xl font-semibold sm:text-4xl">{property.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-ink-soft"><Icon name="pin" /> {property.location} <Rating value={property.rating} count={property.review_count} /></p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => void share()} className="btn-outline btn-sm"><Icon name={copied ? 'check' : 'share'} /> {copied ? 'Link copied' : 'Share'}</button>
              <SaveButton id={property.id} />
            </div>
          </div>

          <div className={`mt-6 grid h-64 gap-2 overflow-hidden rounded-3xl sm:h-[28rem] ${property.images.length > 1 ? 'sm:grid-cols-4 sm:grid-rows-2' : ''}`}>
            {(property.images.length ? property.images.slice(0, 5) : [{ id: 0, url: '' }]).map((image, i) => (
              <button key={image.id} onClick={() => image.url && setViewing(i)} className={`min-h-0 overflow-hidden ${i === 0 ? (property.images.length > 1 ? 'sm:col-span-2 sm:row-span-2' : '') : `hidden sm:block ${property.images.length === 2 ? 'col-span-2 row-span-2' : property.images.length === 3 ? 'col-span-2' : ''}`}`}>
                <Photo url={image.url} label={property.title} className="size-full transition duration-500 hover:scale-105" />
              </button>
            ))}
          </div>
          {property.images.length > 1 && <button onClick={() => setViewing(0)} className="btn-outline btn-sm mt-3">See all {property.images.length} photos</button>}

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_24rem]">
            <div>
              <div className="flex items-center gap-4 border-b border-line pb-6">
                <span className="grid size-14 place-items-center rounded-full bg-forest font-display text-xl text-white">{property.host_name.charAt(0)}</span>
                <div>
                  <p className="font-semibold">Property owner: {property.host_name}</p>
                  <p className="flex items-center gap-1.5 text-sm text-ink-soft"><Icon name="users" /> Up to {property.max_guests} people</p>
                </div>
              </div>

              <h2 className="mt-8 text-2xl font-semibold">About this place</h2>
              <p className="mt-3 whitespace-pre-line break-words leading-7 text-ink-soft">{property.description ?? 'The property owner has not added a description yet.'}</p>

              <h2 className="mt-10 text-2xl font-semibold">What this place offers</h2>
              {property.amenities.length === 0 ? (
                <p className="mt-3 text-ink-soft">No amenities listed.</p>
              ) : (
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {property.amenities.map((a) => <li key={a.id} className="flex items-center gap-3 rounded-xl border border-line bg-card px-4 py-3 text-sm"><Icon name="check" className="size-4 text-success" /> {a.name}</li>)}
                </ul>
              )}

              <h2 className="mt-10 text-2xl font-semibold">Reviews</h2>
              {!property.reviews?.length ? (
                <p className="mt-3 text-ink-soft">No reviews yet. Tourists can review after their stay.</p>
              ) : (
                <ul className="mt-4 grid gap-4 sm:grid-cols-2">
                  {property.reviews.map((r, i) => (
                    <li key={i} className="card p-4">
                      <Stars value={r.rating} />
                      <p className="mt-2 break-words text-sm">{r.comment}</p>
                      <p className="mt-2 text-xs text-ink-soft">{r.name} · {formatDate(r.date)}</p>
                      {r.reply && <p className="mt-3 break-words rounded-xl bg-paper p-3 text-sm text-ink-soft"><b className="text-ink">{property.host_name} replied:</b> {r.reply}</p>}
                    </li>
                  ))}
                </ul>
              )}

              <h2 className="mt-10 text-2xl font-semibold">Good to know</h2>
              <ul className="mt-3 space-y-2 text-ink-soft">
                <li>The property owner confirms each request before it becomes a booking.</li>
                <li>You get the owner's phone number once your stay is confirmed.</li>
                <li>You can cancel free of charge any time before check-in.</li>
              </ul>
            </div>
            <BookingPanel key={property.id} property={property} />
          </div>
        </article>
      )}

      {viewing !== null && property && (
        <Modal title={`Photo ${viewing + 1} of ${property.images.length}`} onClose={() => setViewing(null)}>
          <Photo url={property.images[viewing]?.url} label={property.title} className="max-h-[60vh] w-full rounded-xl" />
          <div className="mt-4 flex justify-between">
            <button className="btn-outline" onClick={() => setViewing((viewing - 1 + property.images.length) % property.images.length)}>Previous</button>
            <button className="btn-outline" onClick={() => setViewing((viewing + 1) % property.images.length)}>Next</button>
          </div>
        </Modal>
      )}
    </AppLayout>
  );
}
