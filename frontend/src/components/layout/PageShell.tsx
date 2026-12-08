import type { ReactNode } from 'react';
import { Globe, Phone } from 'lucide-react';
import aveonInfotechLogo from '../../assets/aveon-infotech-logo.png';
import psgProductsLogo from '../../assets/psg-products-logo.png';
import { COMPANY_INFO } from '../../data/event';

interface PageShellProps {
  children: ReactNode;
}

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg)] text-[var(--color-text-primary)]">
      <header className="w-full border-b border-[var(--color-border-subtle)] bg-[var(--color-surface)]">
        <div className="mx-auto flex w-full max-w-[540px] items-center justify-between gap-3 px-4 py-3 sm:max-w-[560px] sm:px-6 sm:py-3.5">
          <div className="flex min-w-0 flex-1 items-center justify-center sm:justify-start">
            <img
              src={psgProductsLogo}
              alt="Products of PSG Products — Powering Generations of Innovations"
              className="h-13 w-auto max-w-full object-contain sm:h-14"
            />
          </div>

          <span
            className="h-10 w-px shrink-0 bg-[#E2E8F0] sm:h-12"
            aria-hidden="true"
          />

          <div className="flex min-w-0 flex-1 items-center justify-center sm:justify-end">
            <img
              src={aveonInfotechLogo}
              alt={COMPANY_INFO.name}
              className="h-7 w-auto max-w-full object-contain sm:h-9"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[540px] flex-1 px-4 py-4 sm:max-w-[560px] sm:px-6 sm:py-6">
        {children}
      </main>

      <footer className="mt-4 w-full border-t border-[var(--color-border-subtle)] bg-[var(--color-surface)]">
        <div className="mx-auto flex w-full max-w-[540px] flex-col items-center gap-2 px-4 py-5 text-center sm:max-w-[560px] sm:px-6">
          <p className="text-sm font-semibold text-[var(--color-text-primary)]">
            Aveon Infotech Private Limited - CBE
          </p>

          {/* Complete company address to be added later */}
          <div className="min-h-[1rem]" aria-hidden="true" />

          <div className="mt-1 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-[var(--color-text-secondary)]">
            <a
              href="http://www.aveoninfotech.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--color-brand-accent)]"
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand-accent)]" aria-hidden="true" />
              <span>www.aveoninfotech.com</span>
            </a>

            <a
              href="tel:8754006483"
              className="inline-flex items-center gap-1.5 transition-colors hover:text-[var(--color-brand-accent)]"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[var(--color-brand-accent)]" aria-hidden="true" />
              <span>87540 06483</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
