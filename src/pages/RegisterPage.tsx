import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthShell } from '../components/auth/AuthShell';
import { useRegisterMutation } from '../store/authApi';
import type { ApiErrorShape } from '../types/auth.types';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [register, { isLoading }] = useRegisterMutation();
  const [form, setForm] = useState({ name: '', email: '', mobile: '', role: 'GUEST' as 'GUEST' | 'HOST' });
  const [error, setError] = useState('');

  const update = (field: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^\d{10,15}$/.test(form.mobile)) {
      setError('Enter a valid mobile number (10-15 digits).');
      return;
    }

    try {
      await register(form).unwrap();
      navigate('/login', { state: { mobile: form.mobile } });
    } catch (err) {
      const fetchErr = err as { data?: ApiErrorShape };
      setError(fetchErr.data?.errors?.[0]?.message ?? fetchErr.data?.message ?? 'Registration failed');
    }
  };

  return (
    <AuthShell
      eyebrow="Create account"
      title="Join Vistora"
      subtitle="Register as a guest to book stays, or a host to list properties."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brass-dark hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {(['GUEST', 'HOST'] as const).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setForm((f) => ({ ...f, role }))}
              className={`rounded-lg border-2 py-2 text-sm font-medium transition ${
                form.role === role
                  ? 'border-brass bg-brass/10 text-brass-dark'
                  : 'border-line text-ink-soft hover:border-ink-soft/40'
              }`}
            >
              {role === 'GUEST' ? 'I\u2019m a Guest' : 'I\u2019m a Host'}
            </button>
          ))}
        </div>

        <FieldInput label="Full name" value={form.name} onChange={update('name')} placeholder="Sameer Guest" required />
        <FieldInput
          label="Email"
          type="email"
          value={form.email}
          onChange={update('email')}
          placeholder="you@example.com"
          required
        />
        <FieldInput
          label="Mobile number"
          value={form.mobile}
          onChange={update('mobile')}
          placeholder="9811002201"
          required
        />

        {error && <p className="text-sm font-medium text-error">{error}</p>}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded-lg bg-ink py-2.5 font-semibold text-white transition hover:bg-ink-soft disabled:opacity-50"
        >
          {isLoading ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}

function FieldInput({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-ink-soft">{label}</span>
      <input
        {...props}
        className="w-full rounded-lg border-2 border-line bg-card px-3 py-2 text-sm text-ink outline-none transition focus:border-brass"
      />
    </label>
  );
}
