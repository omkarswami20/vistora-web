import { vi } from 'vitest';

export interface Call {
  method: string;
  path: string;
  body: unknown;
  token: string | null;
  credentials: RequestCredentials;
}

type Reply = { status?: number; body: unknown };
export type Routes = Record<string, Reply | ((call: Call) => Reply | Promise<Reply>)>;

export const member = {
  id: 1,
  name: 'Asha Rao',
  email: 'asha@example.com',
  mobile: '9000000002',
  role: 'MEMBER',
  is_verified: true,
  created_at: '2026-01-01T00:00:00.000Z',
} as const;

// Stands in for the backend: replaces fetch, answers from `routes` ("POST /auth/refresh") and
// records every call. Anything not listed is a 404, so a missing route shows up in the test.
export function fakeApi(routes: Routes) {
  const calls: Call[] = [];

  vi.stubGlobal('fetch', async (request: Request) => {
    const { pathname } = new URL(request.url);
    const text = await request.clone().text();
    const call: Call = {
      method: request.method,
      path: pathname.replace(/^\/api/, ''),
      body: text ? JSON.parse(text) : null,
      token: request.headers.get('Authorization')?.replace('Bearer ', '') ?? null,
      credentials: request.credentials,
    };
    calls.push(call);

    const route = routes[`${call.method} ${call.path}`];
    const reply = typeof route === 'function' ? await route(call) : route;
    return new Response(JSON.stringify(reply?.body ?? { message: 'Not found' }), {
      status: reply ? (reply.status ?? 200) : 404,
      headers: { 'Content-Type': 'application/json' },
    });
  });

  return {
    calls,
    to: (path: string) => calls.filter((call) => call.path === path),
  };
}
