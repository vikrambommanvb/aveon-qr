import type { InputHTMLAttributes, ReactNode } from 'react';

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  required?: boolean;
  hideOptionalTag?: boolean;
  leadingIcon?: ReactNode;
  inputRadius?: 'md' | 'input';
  error?: string;
  hint?: string;
}

export function FormField({
  id,
  label,
  required = false,
  hideOptionalTag = false,
  leadingIcon,
  inputRadius = 'md',
  error,
  hint,
  className = '',
  ...inputProps
}: FormFieldProps) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(' ') || undefined;
  const radiusClass =
    inputRadius === 'input'
      ? 'rounded-[var(--radius-input)]'
      : 'rounded-[var(--radius-md)]';

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-[var(--color-text-primary)]"
      >
        {label}
        {required ? (
          <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
            *
          </span>
        ) : !hideOptionalTag ? (
          <span className="ml-1.5 text-xs font-normal text-[var(--color-text-muted)]">
            (Optional)
          </span>
        ) : null}
      </label>

      <div className="relative flex items-center">
        {leadingIcon && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 flex items-center text-[var(--color-text-muted)]"
          >
            {leadingIcon}
          </span>
        )}
        <input
          id={id}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`w-full min-h-[var(--touch-target-min)] ${radiusClass} border bg-[var(--color-surface)] ${
            leadingIcon ? 'pl-10 pr-3.5' : 'px-3.5'
          } py-2.5 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] transition-colors ${
            error
              ? 'border-[var(--color-error)] focus:border-[var(--color-error)]'
              : 'border-[var(--color-border)] focus:border-[var(--color-border-focus)]'
          } focus:outline-none ${className}`}
          {...inputProps}
        />
      </div>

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
