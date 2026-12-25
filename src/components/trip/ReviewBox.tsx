import { useState, type FormEvent } from 'react';
import { Alert } from '../ui/Feedback';
import { Stars } from '../ui/Stars';
import { useAddReviewMutation, useReplyToReviewMutation } from '../../store/bookingApi';
import { formatDate, today } from '../../lib/format';
import { apiError } from '../../utils/apiError';
import type { Trip } from '../../types/booking.types';

export function ReviewBox({ trip }: { trip: Trip }) {
  const { booking, review } = trip;
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [add, adding] = useAddReviewMutation();
  const [reply, replying] = useReplyToReviewMutation();
  const guest = booking.side === 'GUEST';
  const error = adding.error ?? replying.error;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (review) void reply({ id: booking.id, reply: text }).then(() => setText(''));
    else void add({ id: booking.id, rating, comment: text }).then(() => setText(''));
  };

  return (
    <section className="card p-6">
      <h2 className="text-xl font-semibold">{guest ? 'Your review' : 'Tourist review'}</h2>
      {review ? (
        <div className="mt-3">
          <Stars value={review.rating} />
          <p className="mt-2 break-words">{review.comment}</p>
          {review.reply && <p className="mt-3 break-words rounded-xl bg-paper p-3 text-sm"><b>Owner reply:</b> {review.reply}</p>}
        </div>
      ) : (
        <p className="mt-2 text-sm text-ink-soft">
          {booking.check_out > today() ? `Reviews open on ${formatDate(booking.check_out)}, after check-out.` : guest ? 'How was your stay?' : 'The tourist has not written a review yet.'}
        </p>
      )}

      {((guest && !review && booking.check_out <= today()) || (!guest && review && !review.reply)) && (
        <form onSubmit={submit} className="mt-4 space-y-3">
          {!review && (
            <div className="flex gap-1" role="group" aria-label="Your rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`} aria-pressed={rating === n} className={`text-3xl transition hover:scale-110 ${n <= rating ? 'text-amber-500' : 'text-line'}`}>★</button>
              ))}
            </div>
          )}
          <textarea value={text} onChange={(e) => setText(e.target.value)} required minLength={review ? 1 : 3} maxLength={1000} rows={3} aria-label={review ? 'Your reply' : 'Your review'} placeholder={review ? 'Thank your tourist or answer their point' : 'What did you like? What could be better?'} className="input" />
          {error && <Alert>{apiError(error)}</Alert>}
          <button type="submit" disabled={adding.isLoading || replying.isLoading || (!review && !rating)} className="btn-primary">{review ? 'Post reply' : 'Post review'}</button>
        </form>
      )}
    </section>
  );
}
