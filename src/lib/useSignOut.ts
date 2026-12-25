import { useAppDispatch, useAppSelector } from '../store/hooks';
import { authApi, useLogoutMutation } from '../store/authApi';
import { clearCredentials } from '../store/authSlice';

export function useSignOut() {
  const dispatch = useAppDispatch();
  const refreshToken = useAppSelector((s) => s.auth.refreshToken);
  const [logout] = useLogoutMutation();

  return async () => {
    try {
      if (refreshToken) await logout({ refreshToken }).unwrap();
    } finally {
      dispatch(clearCredentials());
      // Drop cached responses so the next account starts clean.
      dispatch(authApi.util.resetApiState());
    }
  };
}
