import { useEffect, useRef } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { lockSession } from '../store/authSlice';

/**
 * Locks the app when the tab regains visibility after being hidden,
 * for any authenticated non-admin user. Admin is exempt (no MPIN).
 */
export function useTabLock() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const wasHidden = useRef(false);

  useEffect(() => {
    if (!user || user.role === 'ADMIN') return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        wasHidden.current = true;
      } else if (document.visibilityState === 'visible' && wasHidden.current) {
        dispatch(lockSession());
        wasHidden.current = false;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [user, dispatch]);
}
