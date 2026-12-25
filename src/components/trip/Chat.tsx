import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Alert } from '../ui/Feedback';
import { useGetMessagesQuery, useSendMessageMutation } from '../../store/bookingApi';
import { apiError } from '../../utils/apiError';

export function Chat({ bookingId, userId, other, open }: { bookingId: number; userId: number; other: string; open: boolean }) {
  // Polling is enough here: a few seconds of delay is fine for trip messages.
  const { data } = useGetMessagesQuery({ id: bookingId, userId }, { pollingInterval: 4000, refetchOnMountOrArgChange: true });
  const [send, { isLoading, error }] = useSendMessageMutation();
  const [text, setText] = useState('');
  const list = useRef<HTMLUListElement>(null);
  const messages = data?.messages ?? [];

  useEffect(() => {
    list.current?.scrollTo(0, list.current.scrollHeight);
  }, [messages.length]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const result = await send({ id: bookingId, body: text });
    if (!('error' in result)) setText('');
  };

  return (
    <section className="card flex h-[28rem] flex-col">
      <h2 className="border-b border-line px-5 py-4 text-xl font-semibold">Chat with {other}</h2>
      <ul ref={list} className="flex-1 space-y-3 overflow-y-auto p-5">
        {messages.length === 0 && <li className="text-center text-sm text-ink-soft">Say hello. Ask about timings, parking or anything else.</li>}
        {messages.map((m) => (
          <li key={m.id} className={`flex flex-col ${m.mine ? 'items-end' : 'items-start'}`}>
            <p className={`max-w-[85%] whitespace-pre-line break-words rounded-2xl px-4 py-2 text-sm ${m.mine ? 'bg-forest text-white' : 'bg-paper'}`}>{m.body}</p>
            <span className="mt-1 text-[11px] text-ink-soft">{m.mine ? 'You' : m.sender_name} · {new Date(m.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span>
          </li>
        ))}
      </ul>
      {error && <div className="px-4"><Alert>{apiError(error)}</Alert></div>}
      {open ? (
        <form onSubmit={(e) => void submit(e)} className="flex gap-2 border-t border-line p-3">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Write a message" aria-label="Message" className="input mt-0" />
          <button type="submit" disabled={isLoading || !text.trim()} className="btn-primary">Send</button>
        </form>
      ) : (
        <p className="border-t border-line p-4 text-center text-sm text-ink-soft">This chat is closed.</p>
      )}
    </section>
  );
}
