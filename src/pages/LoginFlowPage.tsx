import { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { AuthShell } from '../components/auth/AuthShell';
import { CodeInput } from '../components/auth/CodeInput';
import {
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useSetMpinMutation,
  useVerifyMpinMutation,
} from '../store/authApi';
import { useAppDispatch } from '../store/hooks';
import { setCredentials } from '../store/authSlice';
import type { ApiErrorShape, Role } from '../types/auth.types';

type Step = 'MOBILE' | 'OTP' | 'SET_MPIN' | 'ENTER_MPIN';

const OTP_LENGTH: Record<Role, number> = { GUEST: 6, HOST: 6, ADMIN: 5 };

function extractError(err: unknown, fallback: string): string {
  const fetchErr = err as { data?: ApiErrorShape };
  return fetchErr.data?.errors?.[0]?.message ?? fetchErr.data?.message ?? fallback;
}

export default function LoginFlowPage() {
  const location = useLocation() as { state?: { mobile?: string } };
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [requestOtp, { isLoading: requestingOtp }] = useRequestOtpMutation();
  const [verifyOtp, { isLoading: verifyingOtp }] = useVerifyOtpMutation();
  const [setMpin, { isLoading: settingMpin }] = useSetMpinMutation();
  const [verifyMpin, { isLoading: verifyingMpin }] = useVerifyMpinMutation();

  const [step, setStep] = useState<Step>('MOBILE');
  const [mobile, setMobileNum] = useState(location.state?.mobile ?? '');
  const [role, setRole] = useState<Role>('GUEST');
  const [otp, setOtp] = useState('');
  const [otpTicket, setOtpTicket] = useState('');
  const [mpin, setMpinValue] = useState('');
  const [confirmMpin, setConfirmMpin] = useState('');
  const [error, setError] = useState('');

  const handleMobileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!/^\d{10,15}$/.test(mobile)) {
      setError('Enter a valid mobile number.');
      return;
    }
    try {
      const data = await requestOtp({ mobile }).unwrap();
      setRole((data.role as Role) ?? 'GUEST');
      setStep('OTP');
    } catch (err) {
      setError(extractError(err, 'Could not send OTP. Check the number and try again.'));
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const data = await verifyOtp({ mobile, otp }).unwrap();

      if (data.role === 'ADMIN' && data.accessToken && data.refreshToken && data.user) {
        dispatch(setCredentials({ user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken }));
        navigate('/admin', { replace: true });
        return;
      }

      if (data.otpTicket) setOtpTicket(data.otpTicket);
      if (data.status === 'SET_MPIN_REQUIRED') setStep('SET_MPIN');
      else if (data.status === 'ENTER_MPIN') setStep('ENTER_MPIN');
    } catch (err) {
      setError(extractError(err, 'Invalid OTP. Please try again.'));
    }
  };

  const handleSetMpinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mpin.length !== 4) {
      setError('MPIN must be exactly 4 digits.');
      return;
    }
    if (mpin !== confirmMpin) {
      setError('MPINs do not match.');
      return;
    }
    try {
      const data = await setMpin({ mobile, otpTicket, mpin }).unwrap();
      dispatch(setCredentials({ user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken }));
      navigate(data.user.role === 'HOST' ? '/host' : '/guest', { replace: true });
    } catch (err) {
      setError(extractError(err, 'Could not set MPIN. Please try again.'));
    }
  };

  const handleEnterMpinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mpin.length !== 4) {
      setError('Enter your 4-digit MPIN.');
      return;
    }
    try {
      const data = await verifyMpin({ mobile, otpTicket, mpin }).unwrap();
      dispatch(setCredentials({ user: data.user, accessToken: data.accessToken, refreshToken: data.refreshToken }));
      navigate(data.user.role === 'HOST' ? '/host' : '/guest', { replace: true });
    } catch (err) {
      setError(extractError(err, 'Incorrect MPIN. Please try again.'));
    }
  };

  if (step === 'MOBILE') {
    return (
      <AuthShell
        eyebrow="Sign in"
        title="Welcome back"
        subtitle="Enter your mobile number to receive an OTP."
        footer={
          <>
            New to Vistora?{' '}
            <Link to="/register" className="font-medium text-brass-dark hover:underline">
              Create an account
            </Link>
          </>
        }
      >
        <form onSubmit={handleMobileSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Mobile number</span>
            <input
              value={mobile}
              onChange={(e) => setMobileNum(e.target.value.replace(/\D/g, ''))}
              placeholder="9811002201"
              className="w-full rounded-lg border-2 border-line bg-card px-3 py-2 text-sm text-ink outline-none transition focus:border-brass"
              autoFocus
            />
          </label>
          {error && <p className="text-sm font-medium text-error">{error}</p>}
          <button
            type="submit"
            disabled={requestingOtp}
            className="w-full rounded-lg bg-ink py-2.5 font-semibold text-white transition hover:bg-ink-soft disabled:opacity-50"
          >
            {requestingOtp ? 'Sending OTP…' : 'Send OTP'}
          </button>
        </form>
      </AuthShell>
    );
  }

  if (step === 'OTP') {
    const len = OTP_LENGTH[role];
    return (
      <AuthShell
        eyebrow="Verify"
        title="Enter the OTP"
        subtitle={`We sent a ${len}-digit code for ${mobile}. Check the backend terminal (dev mode).`}
      >
        <form onSubmit={handleOtpSubmit} className="space-y-5">
          <CodeInput length={len} value={otp} onChange={setOtp} autoFocus />
          {error && <p className="text-center text-sm font-medium text-error">{error}</p>}
          <button
            type="submit"
            disabled={verifyingOtp || otp.length !== len}
            className="w-full rounded-lg bg-ink py-2.5 font-semibold text-white transition hover:bg-ink-soft disabled:opacity-50"
          >
            {verifyingOtp ? 'Verifying…' : 'Verify OTP'}
          </button>
          <button
            type="button"
            onClick={() => setStep('MOBILE')}
            className="w-full text-center text-xs text-ink-soft hover:text-ink"
          >
            Use a different number
          </button>
        </form>
      </AuthShell>
    );
  }

  if (step === 'SET_MPIN') {
    return (
      <AuthShell eyebrow="Secure your account" title="Set a 4-digit MPIN" subtitle="You'll use this to log in quickly next time.">
        <form onSubmit={handleSetMpinSubmit} className="space-y-6">
          <div>
            <p className="mb-2 text-center text-xs font-medium text-ink-soft">New MPIN</p>
            <CodeInput length={4} value={mpin} onChange={setMpinValue} masked autoFocus />
          </div>
          <div>
            <p className="mb-2 text-center text-xs font-medium text-ink-soft">Confirm MPIN</p>
            <CodeInput length={4} value={confirmMpin} onChange={setConfirmMpin} masked />
          </div>
          {error && <p className="text-center text-sm font-medium text-error">{error}</p>}
          <button
            type="submit"
            disabled={settingMpin}
            className="w-full rounded-lg bg-ink py-2.5 font-semibold text-white transition hover:bg-ink-soft disabled:opacity-50"
          >
            {settingMpin ? 'Setting MPIN…' : 'Set MPIN & continue'}
          </button>
        </form>
      </AuthShell>
    );
  }

  return (
    <AuthShell eyebrow="Sign in" title="Enter your MPIN" subtitle={`Welcome back to ${mobile}.`}>
      <form onSubmit={handleEnterMpinSubmit} className="space-y-6">
        <CodeInput length={4} value={mpin} onChange={setMpinValue} masked autoFocus />
        {error && <p className="text-center text-sm font-medium text-error">{error}</p>}
        <button
          type="submit"
          disabled={verifyingMpin || mpin.length !== 4}
          className="w-full rounded-lg bg-ink py-2.5 font-semibold text-white transition hover:bg-ink-soft disabled:opacity-50"
        >
          {verifyingMpin ? 'Unlocking…' : 'Log in'}
        </button>
      </form>
    </AuthShell>
  );
}
