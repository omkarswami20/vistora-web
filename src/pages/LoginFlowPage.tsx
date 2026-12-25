import { useState } from 'react';
import { useLocation, useNavigate, Link, Navigate } from 'react-router-dom';
import { AuthShell } from '../components/auth/AuthShell';
import { CodeInput } from '../components/auth/CodeInput';
import {
  useGetLoginOptionsQuery,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useSetMpinMutation,
  useVerifyMpinMutation,
} from '../store/authApi';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setCredentials } from '../store/authSlice';
import type { ApiErrorShape } from '../types/auth.types';
import { homeFor } from '../utils/apiError';

type Step = 'MOBILE' | 'OTP' | 'SET_MPIN' | 'ENTER_MPIN';

const OTP_LENGTH = 6;

function extractError(err: unknown, fallback: string): string {
  const fetchErr = err as { data?: ApiErrorShape };
  return fetchErr.data?.errors?.[0]?.message ?? fetchErr.data?.message ?? fallback;
}

// Shown only when the server says it is a demo, so visitors know how to get in.
function DemoNotice({ otp }: { otp: string }) {
  return (
    <div role="note" className="mb-5 rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
      <p className="font-semibold">Demo mode</p>
      <p>
        No SMS is sent. The OTP for every account is <b className="tracking-widest">{otp}</b>. Do not
        enter real personal details.
      </p>
    </div>
  );
}

export default function LoginFlowPage() {
  const location = useLocation() as { state?: { mobile?: string; returnTo?: string } };
  const user = useAppSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [requestOtp, { isLoading: requestingOtp }] = useRequestOtpMutation();
  const [verifyOtp, { isLoading: verifyingOtp }] = useVerifyOtpMutation();
  const [setMpin, { isLoading: settingMpin }] = useSetMpinMutation();
  const [verifyMpin, { isLoading: verifyingMpin }] = useVerifyMpinMutation();

  const { data: options } = useGetLoginOptionsQuery();
  const demo = options?.demoMode && options.demoOtp ? <DemoNotice otp={options.demoOtp} /> : null;

  const [step, setStep] = useState<Step>('MOBILE');
  const [mobile, setMobileNum] = useState(location.state?.mobile ?? '');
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
      await requestOtp({ mobile }).unwrap();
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

      if (data.role === 'ADMIN' && data.accessToken && data.user) {
        dispatch(setCredentials({ user: data.user, accessToken: data.accessToken }));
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
      dispatch(setCredentials({ user: data.user, accessToken: data.accessToken }));
      navigate(location.state?.returnTo ?? homeFor(data.user.role), { replace: true });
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
      dispatch(setCredentials({ user: data.user, accessToken: data.accessToken }));
      navigate(location.state?.returnTo ?? homeFor(data.user.role), { replace: true });
    } catch (err) {
      setError(extractError(err, 'Incorrect MPIN. Please try again.'));
    }
  };

  // Already signed in: there is nothing to do here.
  if (user) return <Navigate to={location.state?.returnTo ?? homeFor(user.role)} replace />;

  if (step === 'MOBILE') {
    return (
      <AuthShell
        eyebrow="Sign in"
        title="Welcome back"
        subtitle="Enter your mobile number to receive an OTP."
        footer={
          <>
            New to Vistora?{' '}
            <Link to="/register" state={location.state} className="font-semibold text-brand hover:underline">
              Create an account
            </Link>
          </>
        }
      >
        {demo}
        <form onSubmit={handleMobileSubmit} className="space-y-4">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-soft">Mobile number</span>
            <input
              value={mobile}
              onChange={(e) => setMobileNum(e.target.value.replace(/\D/g, ''))}
              placeholder="9811002201"
              className="w-full rounded-xl border-2 border-line bg-card px-3 py-2 text-sm text-ink outline-none transition focus:border-brand"
              autoFocus
            />
          </label>
          {error && <p className="text-sm font-medium text-error">{error}</p>}
          <button
            type="submit"
            disabled={requestingOtp}
            className="btn-primary w-full py-3"
          >
            {requestingOtp ? 'Sending OTP…' : 'Send OTP'}
          </button>
        </form>
      </AuthShell>
    );
  }

  if (step === 'OTP') {
    const len = OTP_LENGTH;
    return (
      <AuthShell
        eyebrow="Verify"
        title="Enter the OTP"
        subtitle={
          demo
            ? `Enter the ${len}-digit demo code for ${mobile}.`
            : `Enter the ${len}-digit code for ${mobile}.`
        }
      >
        {demo}
        <form onSubmit={handleOtpSubmit} className="space-y-5">
          <CodeInput length={len} value={otp} onChange={setOtp} autoFocus />
          {error && <p className="text-center text-sm font-medium text-error">{error}</p>}
          <button
            type="submit"
            disabled={verifyingOtp || otp.length !== len}
            className="btn-primary w-full py-3"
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
            className="btn-primary w-full py-3"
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
          className="btn-primary w-full py-3"
        >
          {verifyingMpin ? 'Unlocking…' : 'Log in'}
        </button>
      </form>
    </AuthShell>
  );
}
