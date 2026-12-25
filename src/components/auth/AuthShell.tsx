import type { ReactNode } from 'react';
import { Logo } from '../AppLayout';
import { Icon } from '../ui/Icon';
import { usePageTitle } from '../../lib/hooks';

export function AuthShell({ eyebrow, title, subtitle, children, footer }: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  usePageTitle(eyebrow);

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-forest p-12 text-white lg:flex">
        <div className="absolute -right-24 top-10 size-96 rounded-full bg-brand/40 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="relative"><Logo light /></div>
        <div className="relative max-w-md">
          <p className="font-display text-4xl font-semibold leading-tight">Your next quiet weekend starts here.</p>
          <ul className="mt-8 space-y-3 text-white/80">
            {['No passwords: an OTP, then your own MPIN', 'Request first, pay nothing up front', 'Phone numbers shared only after confirmation'].map((line) => (
              <li key={line} className="flex items-center gap-3"><Icon name="check" className="size-5 text-amber-300" />{line}</li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-white/50">Demo project</p>
      </aside>

      <main className="flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-sm animate-rise">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <p className="text-sm font-semibold text-brand">{eyebrow}</p>
          <h1 className="mt-1 text-3xl font-semibold">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-ink-soft">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-sm text-ink-soft">{footer}</div>}
        </div>
      </main>
    </div>
  );
}
