import type { ButtonHTMLAttributes, ReactNode } from 'react';

export function Card({ title, children, className = '' }: { title?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-[#242428] bg-[#111113] p-5 ${className}`}>
      {title && <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-400">{title}</h3>}
      {children}
    </section>
  );
}

type Variant = 'primary' | 'secondary' | 'ghost';
const VARIANTS: Record<Variant, string> = {
  primary: 'bg-[#e84142] text-white hover:bg-[#ff5556] disabled:bg-[#4a2223] disabled:text-gray-400',
  secondary: 'border border-[#34343a] bg-[#18181b] text-gray-100 hover:border-[#e84142] disabled:opacity-50',
  ghost: 'text-gray-300 hover:text-white hover:bg-[#1c1c1f] disabled:opacity-50',
};

export function Button({ variant = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
    />
  );
}

const TONES = {
  info: 'border-sky-900 bg-sky-950/40 text-sky-200',
  warn: 'border-amber-800 bg-amber-950/40 text-amber-200',
  error: 'border-red-900 bg-red-950/40 text-red-200',
  ok: 'border-emerald-900 bg-emerald-950/40 text-emerald-200',
};

export function Notice({ tone = 'info', children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return <div className={`rounded-lg border px-3 py-2 text-sm ${TONES[tone]}`}>{children}</div>;
}

export function Code({ source }: { source: string }) {
  const lines = source.split('\n');
  return (
    <pre className="max-h-[28rem] overflow-auto rounded-lg border border-[#242428] bg-[#0a0a0b] p-3 font-mono text-xs leading-5 text-gray-200">
      {lines.map((l, i) => (
        <div key={i} className="flex">
          <span className="mr-3 w-8 shrink-0 select-none text-right text-gray-600">{i + 1}</span>
          <span className="whitespace-pre">{l || ' '}</span>
        </div>
      ))}
    </pre>
  );
}

export const inputClass =
  'w-full rounded-lg border border-[#2c2c31] bg-[#0b0b0c] px-3 py-2 text-sm text-gray-100 placeholder-gray-600 focus:border-[#e84142] focus:outline-none';

export function Spinner({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-gray-400">
      <span className="h-3 w-3 animate-spin rounded-full border-2 border-gray-600 border-t-[#e84142]" />
      {label}
    </span>
  );
}

export function shortAddress(a?: string) {
  return a ? `${a.slice(0, 6)}…${a.slice(-4)}` : '';
}
