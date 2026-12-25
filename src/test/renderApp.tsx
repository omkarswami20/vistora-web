import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import App from '../App';
import { store } from '../store';
import { authApi } from '../store/authApi';
import { clearCredentials, setCredentials } from '../store/authSlice';
import { member } from './fakeApi';

// The store is one per app, so each test starts it from signed out.
export function resetStore() {
  store.dispatch(clearCredentials());
  store.dispatch(authApi.util.resetApiState());
}

export const signIn = (accessToken = 'access-1') =>
  store.dispatch(setCredentials({ user: { ...member }, accessToken }));

export function renderApp(path: string) {
  window.history.pushState({}, '', path);
  render(
    <Provider store={store}>
      <App />
    </Provider>,
  );
  return { user: userEvent.setup() };
}
