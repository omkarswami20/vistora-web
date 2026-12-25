import { useState } from 'react';
import { AppLayout } from '../components/AppLayout';
import { Alert, Confirm, Stat, Tabs } from '../components/ui/Feedback';
import { useGetAdminListingsQuery, useGetAuditQuery, useGetStatsQuery, useGetUsersQuery, useResetMpinMutation, useSetSuspensionMutation, useSetVisibilityMutation, type AdminListing, type AdminUser } from '../store/adminApi';
import { formatPrice } from '../lib/format';
import { usePageTitle } from '../lib/hooks';
import { apiError } from '../utils/apiError';

type Tab = 'overview' | 'users' | 'listings' | 'audit';
type Pending = { title: string; message: string; action: string; run: () => Promise<unknown> };

const Row = ({ children }: { children: React.ReactNode }) => <li className="flex flex-wrap items-center gap-3 border-b border-line px-5 py-4 last:border-0">{children}</li>;
const Tag = ({ children }: { children: string }) => <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-error">{children}</span>;

export default function AdminDashboard() {
  usePageTitle('Admin');
  const [tab, setTab] = useState<Tab>('overview');
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [pending, setPending] = useState<Pending | null>(null);
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  const fresh = { refetchOnMountOrArgChange: true };
  const stats = useGetStatsQuery(undefined, fresh).data?.stats;
  const users = useGetUsersQuery({ q: q || undefined, role: role || undefined }, { skip: tab !== 'users', ...fresh });
  const listings = useGetAdminListingsQuery({ q: q || undefined }, { skip: tab !== 'listings', ...fresh });
  const audit = useGetAuditQuery(undefined, { skip: tab !== 'audit', ...fresh });
  const [suspend] = useSetSuspensionMutation();
  const [resetMpin] = useResetMpinMutation();
  const [setVisibility] = useSetVisibilityMutation();

  const confirm = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      const result = (await pending.run()) as { message: string };
      setNotice({ text: result.message });
    } catch (error) {
      setNotice({ text: apiError(error), error: true });
    }
    setBusy(false);
    setPending(null);
  };

  const askSuspend = (u: AdminUser) => setPending({
    title: u.is_suspended ? `Restore ${u.name}?` : `Suspend ${u.name}?`,
    message: u.is_suspended ? 'They can log in again and their listings return.' : `${u.mobile} is logged out everywhere and their listings are hidden.`,
    action: u.is_suspended ? 'Restore' : 'Suspend',
    run: () => suspend({ id: u.id, is_suspended: !u.is_suspended }).unwrap(),
  });
  const askReset = (u: AdminUser) => setPending({
    title: `Reset MPIN for ${u.name}?`,
    message: `Check you are speaking to the owner of ${u.mobile} first. They will set a new MPIN at the next login.`,
    action: 'Reset MPIN',
    run: () => resetMpin(u.id).unwrap(),
  });
  const askHide = (p: AdminListing) => setPending({
    title: p.admin_hidden ? `Restore "${p.title}"?` : `Hide "${p.title}"?`,
    message: p.admin_hidden ? 'Tourists can see and book it again.' : 'Tourists can no longer see or book it. The property owner cannot undo this.',
    action: p.admin_hidden ? 'Restore listing' : 'Hide listing',
    run: () => setVisibility({ id: p.id, hidden: !p.admin_hidden }).unwrap(),
  });

  const error = users.error ?? listings.error ?? audit.error;

  return (
    <AppLayout>
      <p className="text-sm font-semibold text-brand">Control room</p>
      <h1 className="text-3xl font-semibold">Admin</h1>
      <div className="mt-6"><Tabs<Tab> tabs={[['overview', 'Overview'], ['users', 'Users'], ['listings', 'Listings'], ['audit', 'Audit log']]} value={tab} onChange={(next) => { setTab(next); setQ(''); setNotice(null); }} /></div>

      <div className="mt-6 space-y-4">
        {notice && <Alert tone={notice.error ? 'error' : 'success'}>{notice.text}</Alert>}
        {error && <Alert>{apiError(error)}</Alert>}

        {tab === 'overview' && stats && (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <Stat label="Users" value={stats.members} />
            <Stat label="Property owners" value={stats.hosts} />
            <Stat label="Suspended" value={stats.suspended} />
            <Stat label="Listings" value={stats.listings} />
            <Stat label="Hidden listings" value={stats.hidden} />
            <Stat label="Pending requests" value={stats.pending_bookings} />
            <Stat label="Confirmed stays" value={stats.confirmed_bookings} />
            <Stat label="Booked value" value={formatPrice(stats.booked_value)} />
          </div>
        )}

        {(tab === 'users' || tab === 'listings') && (
          <div className="flex flex-wrap gap-3">
            <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} placeholder={tab === 'users' ? 'Search name, email or mobile' : 'Search title, place or owner'} aria-label="Search" className="input mt-0 max-w-sm" />
            {tab === 'users' && (
              <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role" className="input mt-0 w-auto">
                <option value="">All roles</option><option value="MEMBER">Users</option><option value="ADMIN">Admins</option>
              </select>
            )}
          </div>
        )}

        {tab === 'users' && users.data && (
          <ul className="card">
            {users.data.users.length === 0 && <Row>No users match.</Row>}
            {users.data.users.map((u) => (
              <Row key={u.id}>
                <span className="grid size-10 place-items-center rounded-full bg-forest font-semibold text-white">{u.name.charAt(0)}</span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">{u.name} <span className="text-xs text-ink-soft">{u.role === 'ADMIN' ? 'Admin' : 'User'}</span>{u.is_suspended && <Tag>Suspended</Tag>}</p>
                  <p className="truncate text-sm text-ink-soft">{u.mobile} · {u.email}</p>
                </div>
                {u.role !== 'ADMIN' && (
                  <>
                    <button onClick={() => askReset(u)} className="btn-ghost btn-sm">Reset MPIN</button>
                    <button onClick={() => askSuspend(u)} className="btn-outline btn-sm">{u.is_suspended ? 'Restore' : 'Suspend'}</button>
                  </>
                )}
              </Row>
            ))}
          </ul>
        )}

        {tab === 'listings' && listings.data && (
          <ul className="card">
            {listings.data.properties.length === 0 && <Row>No listings match.</Row>}
            {listings.data.properties.map((p) => (
              <Row key={p.id}>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">{p.title}{p.admin_hidden && <Tag>Hidden</Tag>}{!p.is_active && <Tag>Paused</Tag>}{p.host_suspended && <Tag>Owner suspended</Tag>}</p>
                  <p className="text-sm text-ink-soft">{p.location} · {formatPrice(p.price_per_night)} · {p.host_name}</p>
                </div>
                <button onClick={() => askHide(p)} className="btn-outline btn-sm">{p.admin_hidden ? 'Restore' : 'Hide'}</button>
              </Row>
            ))}
          </ul>
        )}

        {tab === 'audit' && audit.data && (
          <ul className="card">
            {audit.data.entries.length === 0 && <Row>No admin actions yet.</Row>}
            {audit.data.entries.map((e) => (
              <Row key={e.id}>
                <div className="flex-1"><p className="text-sm font-semibold">{e.action.replaceAll('_', ' ').toLowerCase()} · {e.target}</p><p className="text-xs text-ink-soft">by {e.actor_name ?? 'deleted user'}</p></div>
                <time className="text-xs text-ink-soft">{new Date(e.created_at).toLocaleString('en-IN')}</time>
              </Row>
            ))}
          </ul>
        )}
      </div>

      {pending && <Confirm title={pending.title} message={pending.message} action={pending.action} busy={busy} onClose={() => setPending(null)} onConfirm={() => void confirm()} />}
    </AppLayout>
  );
}
