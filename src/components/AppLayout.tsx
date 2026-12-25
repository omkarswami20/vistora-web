import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { authApi, useLogoutMutation } from '../store/authApi';
import { clearCredentials } from '../store/authSlice';
import { primaryButton, secondaryButton } from './ui';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `border-b-2 pb-0.5 text-sm font-medium transition ${
    isActive ? 'border-brass text-ink' : 'border-transparent text-ink-soft hover:text-ink'
  }`;

// The one page frame for visitors and every role.
export function AppLayout({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const refreshToken = useAppSelector((s) => s.auth.refreshToken);
  const [logout] = useLogoutMutation();

  const handleLogout = async () => {
    try {
      if (refreshToken) await logout({ refreshToken }).unwrap();
    } finally {
      dispatch(clearCredentials());
      // Drop cached responses so the next account starts clean. Protected pages redirect to
      // /login by themselves; public pages stay where they are.
      dispatch(authApi.util.resetApiState());
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-8 gap-y-3 px-4 py-4">
          <Link to="/" className="font-display text-xl font-semibold text-ink">
            Vistora
          </Link>
          <nav className="flex gap-5">
            <NavLink to="/explore" className={navClass}>
              Explore
            </NavLink>
            {user?.role === 'HOST' && (
              <>
                <NavLink to="/host" end className={navClass}>
                  My listings
                </NavLink>
                <NavLink to="/host/new" className={navClass}>
                  New listing
                </NavLink>
              </>
            )}
            {user?.role === 'ADMIN' && (
              <NavLink to="/admin" className={navClass}>
                Admin
              </NavLink>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {user ? (
              <>
                <span className="text-sm text-ink-soft">{user.name}</span>
                <button onClick={() => void handleLogout()} className={secondaryButton}>
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={secondaryButton}>
                  Log in
                </Link>
                <Link to="/register" className={primaryButton}>
                  Sign up
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
