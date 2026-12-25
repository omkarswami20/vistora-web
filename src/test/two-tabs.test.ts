import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeApi, member } from './fakeApi';

// Each "tab" is its own copy of the app's modules; they share localStorage and the browser lock.
async function openTab() {
  vi.resetModules();
  const { store } = await import('../store');
  const { authApi } = await import('../store/authApi');
  return { store, loadMe: () => store.dispatch(authApi.endpoints.getMe.initiate(member.id)) };
}

function stubWebLocks() {
  let queue: Promise<unknown> = Promise.resolve();
  Object.defineProperty(navigator, 'locks', {
    configurable: true,
    value: {
      request: (_name: string, task: () => Promise<unknown>) => (queue = queue.then(task, task)),
    },
  });
}

describe('two tabs loading at once', () => {
  beforeEach(() => localStorage.setItem('user', JSON.stringify(member)));

  it('never send the same refresh token twice', async () => {
    stubWebLocks();
    // The server's rule: the cookie works once and is replaced by the response.
    let cookie = 1;
    let inFlight = 0;
    let overlapped = false;
    const api = fakeApi({
      'POST /auth/refresh': async () => {
        if (inFlight++) overlapped = true;
        await new Promise((resolve) => setTimeout(resolve, 20));
        inFlight--;
        return { body: { accessToken: `access-${++cookie}` } };
      },
      'GET /auth/me': { body: { user: member } },
    });

    const first = await openTab();
    const second = await openTab();
    await Promise.all([first.loadMe(), second.loadMe()]);

    expect(overlapped).toBe(false);
    expect(api.to('/auth/refresh')).toHaveLength(2);
    expect(first.store.getState().auth.accessToken).toBe('access-2');
    expect(second.store.getState().auth.accessToken).toBe('access-3');
  });
});
