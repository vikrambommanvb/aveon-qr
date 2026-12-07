import { Check } from 'lucide-react';

export type RegistrationStep = 1 | 2 | 3;

interface StepIndicatorProps {
  currentStep: RegistrationStep;
}

const STEPS: { step: RegistrationStep; label: string }[] = [
  { step: 1, label: 'Your Details' },
  { step: 2, label: 'Interested Services' },
  { step: 3, label: 'Confirmation' },
];

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <nav aria-label="Registration progress" className="mb-5">
      <ol className="grid grid-cols-3 gap-2">
        {STEPS.map(({ step, label }) => {
          const isCompleted = currentStep > step;
          const isCurrent = currentStep === step;

          return (
            <li
              key={step}
              aria-current={isCurrent ? 'step' : undefined}
              className={`flex flex-col gap-1.5 rounded-[var(--radius-md)] border px-2.5 py-2 text-left transition-colors ${
                isCurrent
                  ? 'border-[var(--color-primary)] bg-[var(--color-surface)]'
                  : isCompleted
                    ? 'border-[var(--color-border)] bg-[var(--color-surface-muted)]'
                    : 'border-[var(--color-border-subtle)] bg-[var(--color-surface)]'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span
                  className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                    isCompleted
                      ? 'bg-[var(--color-success)] text-[var(--color-text-inverse)]'
                      : isCurrent
                        ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                        : 'bg-[var(--color-surface-muted)] text-[var(--color-text-muted)]'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    step
                  )}
                </span>
                <span
                  className={`text-xs font-medium leading-tight ${
                    isCurrent
                      ? 'text-[var(--color-text-primary)]'
                      : 'text-[var(--color-text-muted)]'
                  }`}
                >
                  {label}
                </span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
