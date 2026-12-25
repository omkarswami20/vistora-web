import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { useGetMeQuery } from '../store/authApi';
import { useSignOut } from '../lib/useSignOut';
import { Icon } from './ui/Icon';

const LINKS = {
  visitor: [['/explore', 'Explore'], ['/saved', 'Saved']],
  travelling: [['/explore', 'Explore'], ['/trips', 'My trips'], ['/saved', 'Saved']],
  hosting: [['/owner', 'Dashboard'], ['/owner/new', 'New listing']],
  admin: [['/admin', 'Admin'], ['/explore', 'Explore']],
} as const;

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`flex items-center gap-2 font-display text-2xl font-semibold ${light ? 'text-white' : 'text-ink'}`}>
      <span className="grid size-8 place-items-center rounded-xl bg-brand text-base text-white">V</span>
      Vistora
    </Link>
  );
}

export function AppLayout({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  const user = useAppSelector((s) => s.auth.user);
  const signOut = useSignOut();
  const { pathname } = useLocation();
  // The mobile menu is open only for the page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  // One account, two hats: the address decides which menu is shown.
  const hosting = pathname === '/owner' || pathname.startsWith('/owner/');
  const member = user?.role === 'MEMBER';
  const links = LINKS[!user ? 'visitor' : !member ? 'admin' : hosting ? 'hosting' : 'travelling'];
  const swap = hosting ? { to: '/explore', label: 'Tourist view' } : { to: '/owner', label: 'Property owner view' };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  // A suspended account is signed out as soon as the app notices.
  const { error } = useGetMeQuery(user?.id ?? 0, { skip: !user, pollingInterval: 60000, refetchOnMountOrArgChange: 30 });
  const suspended = Boolean(user && error && 'status' in error && error.status === 403);
  useEffect(() => {
    if (suspended) void signOut();
  }, [suspended, signOut]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-2 text-sm font-semibold transition ${isActive ? 'bg-ink text-white' : 'text-ink-soft hover:bg-black/5 hover:text-ink'}`;
  const nav = links.map(([to, label]) => (
    <NavLink key={to} to={to} end className={navClass}>{label}</NavLink>
  ));

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center gap-6 px-4 sm:px-6">
          <Logo />
          <nav className="hidden gap-1 md:flex">{nav}</nav>
          <div className="ml-auto flex items-center gap-2">
            {user ? (
              <>
                {member && <Link to={swap.to} className="btn-outline btn-sm max-md:hidden">{swap.label}</Link>}
                <span className="hidden items-center gap-2 text-sm font-medium sm:flex">
                  <span className="grid size-9 place-items-center rounded-full bg-forest font-semibold text-white">{user.name.charAt(0)}</span>
                  <span className="max-w-32 truncate">{user.name}</span>
                </span>
                <button onClick={() => void signOut()} className="btn-outline btn-sm">Log out</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">Log in</Link>
                <Link to="/register" className="btn-dark max-sm:hidden">Sign up</Link>
              </>
            )}
            <button onClick={() => setOpenOn(open ? null : pathname)} className="btn-ghost md:hidden" aria-label="Menu" aria-expanded={open}>
              <Icon name={open ? 'close' : 'menu'} className="size-5" />
            </button>
          </div>
        </div>
        {open && <nav className="flex flex-col gap-1 border-t border-line px-4 py-3 md:hidden">
          {nav}
          {member && <NavLink to={swap.to} end className={navClass}>{swap.label}</NavLink>}
          {!user && <NavLink to="/register" className={navClass}>Sign up</NavLink>}
        </nav>}
      </header>

      <main className={`w-full flex-1 ${wide ? '' : 'mx-auto max-w-7xl px-4 py-8 sm:px-6'}`}>{children}</main>

      <footer className="mt-16 border-t border-line bg-card">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-ink-soft sm:px-6">
          <Logo />
          <p>Places listed by real property owners. Phone numbers are shared only after a booking is confirmed.</p>
          <p>Demo project · payments are pretend</p>
        </div>
      </footer>
    </div>
  );
}
