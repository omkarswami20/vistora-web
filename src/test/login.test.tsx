import { screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { store } from '../store';
import { fakeApi, member, type Routes } from './fakeApi';
import { renderApp, resetStore } from './renderApp';

const routes: Routes = {
  'POST /auth/otp/request': { body: { message: 'OTP sent', otpSent: true, role: 'MEMBER' } },
  'POST /auth/otp/verify': (call) =>
    (call.body as { otp: string }).otp === '123456'
      ? { body: { message: 'OTP verified', status: 'ENTER_MPIN', otpTicket: 'ticket-1' } }
      : { status: 400, body: { message: 'Invalid OTP' } },
  'POST /auth/mpin/verify': { body: { message: 'ok', user: member, accessToken: 'access-1' } },
  'GET /auth/me': { body: { user: member } },
};

async function enterOtp(otp: string) {
  const { user } = renderApp('/login');
  await user.type(screen.getByPlaceholderText('9811002201'), member.mobile);
  await user.click(screen.getByRole('button', { name: 'Send OTP' }));
  await screen.findByRole('heading', { name: 'Enter the OTP' });
  // The first box has focus and typing moves along the row.
  await user.keyboard(otp);
  await user.click(screen.getByRole('button', { name: 'Verify OTP' }));
  return user;
}

describe('login', () => {
  beforeEach(resetStore);

  it('signs in with OTP and MPIN and leaves no token in localStorage', async () => {
    const api = fakeApi(routes);
    const user = await enterOtp('123456');

    await screen.findByRole('heading', { name: 'Enter your MPIN' });
    await user.click(document.querySelector('input[type="password"]')!);
    await user.keyboard('1234');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    await screen.findByRole('button', { name: 'Log out' });
    expect(window.location.pathname).toBe('/explore');
    expect(api.to('/auth/mpin/verify')[0]).toMatchObject({
      body: { mobile: member.mobile, otpTicket: 'ticket-1', mpin: '1234' },
      credentials: 'include',
    });
    expect(store.getState().auth.accessToken).toBe('access-1');
    expect(Object.keys(localStorage)).toEqual(['user']);
    expect(JSON.stringify(localStorage)).not.toContain('access-1');
  });

  it('shows the server message for a wrong OTP', async () => {
    fakeApi(routes);
    await enterOtp('000000');

    expect(await screen.findByText('Invalid OTP')).toBeInTheDocument();
    expect(store.getState().auth.user).toBeNull();
  });

  it('shows the demo notice only when the server says it is a demo', async () => {
    fakeApi({ ...routes, 'GET /auth/login-options': { body: { demoMode: true, demoOtp: '123456' } } });
    renderApp('/login');

    expect(await screen.findByRole('note')).toHaveTextContent('123456');
  });

  it('shows no demo notice otherwise', async () => {
    const api = fakeApi({ ...routes, 'GET /auth/login-options': { body: { demoMode: false } } });
    renderApp('/login');

    await waitFor(() => expect(api.to('/auth/login-options')).toHaveLength(1));
    expect(screen.queryByRole('note')).not.toBeInTheDocument();
  });

  it('rejects a short mobile number without calling the API', async () => {
    const api = fakeApi(routes);
    const { user } = renderApp('/login');
    await user.type(screen.getByPlaceholderText('9811002201'), '123');
    await user.click(screen.getByRole('button', { name: 'Send OTP' }));

    expect(screen.getByText('Enter a valid mobile number.')).toBeInTheDocument();
    await waitFor(() => expect(api.to('/auth/otp/request')).toHaveLength(0));
  });
});
