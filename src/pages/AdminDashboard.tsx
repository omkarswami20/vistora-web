import { useState, type FormEvent } from 'react';
import { AppLayout } from '../components/AppLayout';
import { inputClass, primaryButton, secondaryButton } from '../components/ui';
import { useSetSuspensionMutation } from '../store/adminApi';
import { apiError } from '../utils/apiError';

export default function AdminDashboard() {
  const [userId, setUserId] = useState('');
  const [setSuspension, { data, error, isLoading }] = useSetSuspensionMutation();
  const id = Number(userId);
  const valid = Number.isInteger(id) && id > 0;

  const submit = (isSuspended: boolean) => {
    if (valid) void setSuspension({ id, is_suspended: isSuspended });
  };

  return (
    <AppLayout>
      <h1 className="font-display text-2xl font-semibold text-ink">Admin</h1>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          submit(true);
        }}
        className="mt-6 max-w-md space-y-4 rounded-xl border border-line bg-card p-5"
      >
        <h2 className="font-display text-lg font-semibold text-ink">Suspend a user</h2>
        <label className="block text-sm text-ink-soft">
          User ID
          <input value={userId} onChange={(e) => setUserId(e.target.value.replace(/\D/g, ''))} inputMode="numeric" className={inputClass} />
        </label>
        <div className="flex gap-3">
          <button type="submit" disabled={!valid || isLoading} className={primaryButton}>
            Suspend
          </button>
          <button type="button" disabled={!valid || isLoading} onClick={() => submit(false)} className={secondaryButton}>
            Unsuspend
          </button>
        </div>
        {error && <p role="alert" className="text-sm text-error">{apiError(error)}</p>}
        {!error && data && (
          <p role="status" className="text-sm text-ink">
            {data.message}: {data.user.name} ({data.user.role})
          </p>
        )}
        <p className="text-xs text-ink-soft">The API has no user list yet, so you need the user's ID.</p>
      </form>
    </AppLayout>
  );
}
