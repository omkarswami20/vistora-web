import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { BookingStatus } from '../../types/booking.types';
import { Icon } from './Icon';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  // Drawn on <body>: an animated or transformed parent would otherwise trap the dialog inside it.
  return createPortal(
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/50 p-4 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="card max-h-[90vh] w-full max-w-md animate-rise overflow-y-auto p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="btn-ghost -mr-2 -mt-1" aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <div className="mt-3">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function Confirm({ title, message, action, busy, onConfirm, onClose }: {
  title: string;
  message: ReactNode;
  action: string;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="text-sm text-ink-soft">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={onClose} className="btn-outline">Keep as is</button>
        <button onClick={onConfirm} disabled={busy} className="btn-primary">{busy ? 'Working…' : action}</button>
      </div>
    </Modal>
  );
}

export function Alert({ children, tone = 'error' }: { children: ReactNode; tone?: 'error' | 'success' }) {
  const tones = { error: 'bg-red-50 text-error', success: 'bg-emerald-50 text-success' };
  return (
    <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm font-medium ${tones[tone]}`}>
      {children}
    </p>
  );
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-ink-soft">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

const STATUS: Record<BookingStatus, [string, string]> = {
  PENDING: ['Awaiting owner', 'bg-amber-50 text-amber-800'],
  CONFIRMED: ['Confirmed', 'bg-emerald-50 text-success'],
  REJECTED: ['Declined', 'bg-red-50 text-error'],
  CANCELLED: ['Cancelled', 'bg-stone-100 text-ink-soft'],
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  const [label, tone] = STATUS[status];
  return <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>{label}</span>;
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="mt-1.5 font-display text-3xl font-semibold">{value}</p>
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: [T, string][]; value: T; onChange: (tab: T) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-line" role="tablist">
      {tabs.map(([id, label]) => (
        <button key={id} role="tab" aria-selected={value === id} onClick={() => onChange(id)} className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition ${value === id ? 'border-brand text-ink' : 'border-transparent text-ink-soft hover:text-ink'}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
