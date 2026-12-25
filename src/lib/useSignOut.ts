import { useAppDispatch } from '../store/hooks';
import { authApi, useLogoutMutation } from '../store/authApi';
import { clearCredentials } from '../store/authSlice';

export function useSignOut() {
  const dispatch = useAppDispatch();
  const [logout] = useLogoutMutation();

  return async () => {
    try {
      // The server revokes the cookie's token and clears the cookie.
      await logout().unwrap();
    } finally {
      dispatch(clearCredentials());
      // Drop cached responses so the next account starts clean.
      dispatch(authApi.util.resetApiState());
    }
  };
}
