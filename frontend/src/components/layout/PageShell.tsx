import type { ReactNode } from 'react';
import { Calendar, MapPin } from 'lucide-react';
import aveonLogo from '../../assets/aveon-logo.png';
import { COMPANY_INFO, EVENT_INFO } from '../../data/event';

interface PageShellProps {
  children: ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <header className="border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]">
        <div className="mx-auto w-full max-w-xl px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src={aveonLogo}
                alt={COMPANY_INFO.name}
                className="h-7 w-auto object-contain"
              />
              <span className="h-5 w-px bg-[var(--color-border-subtle)]" aria-hidden="true" />
              <span className="text-sm font-semibold tracking-tight text-[var(--color-text-primary)]">
                {COMPANY_INFO.name}
              </span>
            </div>
          </div>

          <div className="mt-3 border-t border-[var(--color-border-subtle)] pt-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">
              {EVENT_INFO.name}
            </p>
            <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
              {EVENT_INFO.description}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--color-text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {EVENT_INFO.dates}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {EVENT_INFO.venue}
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-5 sm:py-7">
        {children}
      </main>

      <footer className="border-t border-[var(--color-border-subtle)] bg-[var(--color-surface)] py-4">
        <div className="mx-auto w-full max-w-xl px-4 text-center text-xs text-[var(--color-text-muted)]">
          {COMPANY_INFO.name} · {EVENT_INFO.name}
        </div>
      </footer>
    </div>
  );
}
