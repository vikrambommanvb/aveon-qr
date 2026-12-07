import type { InputHTMLAttributes } from 'react';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
}

export function FormField({
  id,
  label,
  required = false,
  error,
  hint,
  className = '',
  ...inputProps
}: FormFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-medium text-[var(--color-text-primary)]"
      >
        {label}
        {required ? (
          <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="ml-1.5 text-xs font-normal text-[var(--color-text-muted)]">
            (Optional)
          </span>
        )}
      </label>

      <input
        id={id}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={`w-full min-h-[var(--touch-target-min)] rounded-[var(--radius-md)] border bg-[var(--color-surface)] px-3.5 py-2.5 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors ${
          error
            ? 'border-[var(--color-error)] focus:border-[var(--color-error)]'
            : 'border-[var(--color-border)] focus:border-[var(--color-border-focus)]'
        } focus:outline-none ${className}`}
        {...inputProps}
      />

      {hint && !error && (
        <p id={hintId} className="text-xs text-[var(--color-text-muted)]">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-medium text-[var(--color-error)]"
        >
          {error}
        </p>
      )}
    </div>
  );
}
