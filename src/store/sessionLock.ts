import { Mutex } from 'async-mutex';

const fallback = new Mutex();

// A refresh token works once, and the cookie holding it is shared by every tab. Anything that uses
// or replaces it (refresh, logout) runs one at a time across the whole browser, otherwise two tabs
// would send the same token and the server would treat the second one as theft.
export function withSessionLock<T>(task: () => Promise<T>): Promise<T> {
  // Web Locks exist only on https and localhost; elsewhere this protects a single tab.
  if (!navigator.locks) return fallback.runExclusive(task);
  return navigator.locks.request('vistora-session', task) as Promise<T>;
}
