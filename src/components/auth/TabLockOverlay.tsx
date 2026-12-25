import { useState } from 'react';
import { CodeInput } from './CodeInput';
import { authApi, useUnlockMpinMutation, useLogoutMutation } from '../../store/authApi';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { unlockSession, clearCredentials } from '../../store/authSlice';
import type { ApiErrorShape } from '../../types/auth.types';

export function TabLockOverlay() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const refreshToken = useAppSelector((s) => s.auth.refreshToken);
  const [unlockMpin, { isLoading }] = useUnlockMpinMutation();
  const [logout] = useLogoutMutation();

  const [mpin, setMpin] = useState('');
  const [error, setError] = useState('');

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mpin.length !== 4) {
      setError('Enter your 4-digit MPIN.');
      return;
    }
    try {
      await unlockMpin({ mpin }).unwrap();
      dispatch(unlockSession());
      setMpin('');
    } catch (err) {
      const fetchErr = err as { data?: ApiErrorShape };
      setError(fetchErr.data?.message ?? 'Invalid MPIN');
      setMpin('');
    }
  };

  const handleLogout = async () => {
    try {
      if (refreshToken) await logout({ refreshToken }).unwrap();
    } finally {
      dispatch(clearCredentials());
      dispatch(authApi.util.resetApiState());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 px-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-card p-7 text-center shadow-2xl">
        <div className="font-display text-2xl font-semibold text-ink">Vistora</div>
        <h2 className="mt-4 text-lg font-semibold text-ink">Session locked</h2>
        <p className="mt-1 text-sm text-ink-soft">
          {user?.name ? `Welcome back, ${user.name}. ` : ''}Enter your MPIN to resume.
        </p>

        <form onSubmit={handleUnlock} className="mt-6 space-y-5">
          <CodeInput length={4} value={mpin} onChange={setMpin} masked autoFocus disabled={isLoading} />
          {error && <p className="text-sm font-medium text-error">{error}</p>}
          <button
            type="submit"
            disabled={isLoading || mpin.length !== 4}
            className="w-full rounded-lg bg-ink py-2.5 font-semibold text-white transition hover:bg-ink-soft disabled:opacity-50"
          >
            {isLoading ? 'Unlocking…' : 'Unlock'}
          </button>
        </form>

        <button onClick={() => void handleLogout()} className="mt-4 text-xs text-ink-soft underline hover:text-error">
          Log out instead
        </button>
      </div>
    </div>
  );
}
