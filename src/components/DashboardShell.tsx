import type { ReactNode } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { useLogoutMutation } from '../store/authApi';
import { clearCredentials } from '../store/authSlice';

export function DashboardShell({ label, children }: { label: string; children: ReactNode }) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const refreshToken = useAppSelector((s) => s.auth.refreshToken);
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      if (refreshToken) await logout({ refreshToken }).unwrap();
    } finally {
      dispatch(clearCredentials());
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="flex items-center justify-between border-b border-line bg-card px-6 py-4">
        <div>
          <div className="font-display text-lg font-semibold text-ink">Vistora</div>
          <div className="text-xs uppercase tracking-[0.15em] text-brass-dark">{label}</div>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-ink-soft">{user?.name}</span>
          <button
            onClick={() => void handleLogout()}
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-ink-soft transition hover:border-error hover:text-error"
          >
            Log out
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-10">{children}</main>
    </div>
  );
}
