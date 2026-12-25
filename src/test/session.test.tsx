import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { store } from '../store';
import { syncFromStorage } from '../store/authSlice';
import { fakeApi, member, type Routes } from './fakeApi';
import { renderApp, resetStore, signIn } from './renderApp';

const routes: Routes = {
  'GET /auth/me': (call) =>
    call.token === 'access-2'
      ? { body: { user: member } }
      : { status: 401, body: { message: 'Access token expired' } },
  'GET /bookings': (call) =>
    call.token === 'access-2'
      ? { body: { bookings: [] } }
      : { status: 401, body: { message: 'Access token expired' } },
  'POST /auth/refresh': { body: { message: 'ok', accessToken: 'access-2' } },
  'POST /auth/logout': { body: { message: 'ok', loggedOut: true } },
};

// What a page load looks like: the profile is in storage, the token is gone.
function reload() {
  localStorage.setItem('user', JSON.stringify(member));
  store.dispatch(syncFromStorage());
}

describe('session', () => {
  beforeEach(resetStore);

  it('restores the access token with one refresh after a reload', async () => {
    const api = fakeApi(routes);
    reload();
    renderApp('/trips');

    await waitFor(() => expect(api.to('/auth/me')).toHaveLength(1));
    expect(api.calls[0]).toMatchObject({ path: '/auth/refresh', credentials: 'include' });
    expect(api.calls[0].body).toBeNull();
    expect(api.to('/auth/refresh')).toHaveLength(1);
    expect(api.to('/auth/me')[0].token).toBe('access-2');
    expect(store.getState().auth.accessToken).toBe('access-2');
  });

  it('refreshes once when several requests find the token expired', async () => {
    const api = fakeApi(routes);
    signIn('stale');
    renderApp('/trips');

    await waitFor(() => expect(api.to('/bookings').at(-1)?.token).toBe('access-2'));
    await waitFor(() => expect(api.to('/auth/me').at(-1)?.token).toBe('access-2'));
    expect(api.to('/auth/refresh')).toHaveLength(1);
  });

  it('signs out when the cookie is no longer valid', async () => {
    fakeApi({ ...routes, 'POST /auth/refresh': { status: 401, body: { message: 'revoked' } } });
    // jsdom cannot navigate; the app redirects to /login here.
    vi.spyOn(console, 'error').mockImplementation(() => {});
    reload();
    renderApp('/trips');

    await waitFor(() => expect(store.getState().auth.user).toBeNull());
    expect(localStorage.getItem('user')).toBeNull();
  });

  it('keeps the user signed in when the server is unavailable', async () => {
    const api = fakeApi({ ...routes, 'POST /auth/refresh': { status: 503, body: { message: 'down' } } });
    reload();
    renderApp('/trips');

    await waitFor(() => expect(api.to('/auth/refresh').length).toBeGreaterThan(0));
    expect(store.getState().auth.user).not.toBeNull();
  });

  it('keeps the screen locked after a reload', () => {
    fakeApi(routes);
    localStorage.setItem('locked', '1');
    reload();
    renderApp('/trips');

    expect(screen.getByRole('heading', { name: 'Session locked' })).toBeInTheDocument();
  });

  it('signs out on the server and drops the session when another tab logs out', async () => {
    const api = fakeApi(routes);
    signIn('access-2');
    const { user } = renderApp('/trips');

    await user.click(screen.getByRole('button', { name: 'Log out' }));
    await waitFor(() => expect(api.to('/auth/logout')).toHaveLength(1));
    expect(store.getState().auth.accessToken).toBeNull();

    signIn('access-2');
    localStorage.removeItem('user'); // what logging out in another tab does
    window.dispatchEvent(new StorageEvent('storage', { key: 'user' }));
    expect(store.getState().auth).toMatchObject({ user: null, accessToken: null });
  });
});
