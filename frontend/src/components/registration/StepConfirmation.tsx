import { useState, type FormEvent } from 'react';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { COMPANY_INFO, EVENT_INFO } from '../../data/event';
import type { RegistrationFormState, ServiceItem } from '../../types/registration';

interface StepConfirmationProps {
  services: ServiceItem[];
  formState: RegistrationFormState;
  isSubmitting: boolean;
  isSubmitted: boolean;
  submitError: string | null;
  onConsentChange: (consent: boolean) => void;
  onBack: () => void;
  onConfirmSubmit: () => void;
  onReset: () => void;
}

export function StepConfirmation({
  services,
  formState,
  isSubmitting,
  isSubmitted,
  submitError,
  onConsentChange,
  onBack,
  onConfirmSubmit,
  onReset,
}: StepConfirmationProps) {
  const [consentError, setConsentError] = useState<string | null>(null);

  const selectedServices = services.filter((s) =>
    formState.selectedServiceIds.includes(s.id)
  );

  if (isSubmitted) {
    return (
      <section
        aria-live="polite"
        className="rounded-[var(--radius-lg)] border border-[var(--color-success-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-6"
      >
        <div className="flex flex-col items-start gap-3">
          <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-success-bg)] text-[var(--color-success)]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
              Thank you for registering
            </h1>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
              Your details have been recorded for {COMPANY_INFO.name} at{' '}
              {EVENT_INFO.name}. Our team will follow up with you regarding your
              selected services.
            </p>
          </div>
        </div>

        <div className="mt-5 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-muted)] p-3.5 text-sm">
          <p className="font-medium text-[var(--color-text-primary)]">
            {formState.details.fullName}
          </p>
          <p className="text-[var(--color-text-secondary)]">
            {formState.details.email} · {formState.details.mobileNumber}
          </p>
          <p className="mt-2 text-xs text-[var(--color-text-muted)]">
            Services selected: {selectedServices.map((s) => s.name).join(', ')}
          </p>
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex w-full min-h-[var(--touch-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-base font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-muted)] cursor-pointer"
          >
            Register Another Visitor
          </button>
        </div>
      </section>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!formState.consentGiven) {
      setConsentError('Please confirm your consent before submitting.');
      return;
    }

    setConsentError(null);
    onConfirmSubmit();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-6"
    >
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Confirm Your Registration
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Review your details below before submitting.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mb-4 rounded-[var(--radius-md)] border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-error)]"
        >
          {submitError}
        </div>
      )}

      <div className="flex flex-col gap-4">
        <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg)] p-3.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Visitor Details
          </h2>
          <dl className="mt-2.5 grid grid-cols-1 gap-2 text-sm">
            <div>
              <dt className="text-xs text-[var(--color-text-muted)]">Full Name</dt>
              <dd className="font-medium text-[var(--color-text-primary)]">
                {formState.details.fullName}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--color-text-muted)]">Mobile Number</dt>
              <dd className="font-medium text-[var(--color-text-primary)]">
                {formState.details.mobileNumber}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[var(--color-text-muted)]">Email Address</dt>
              <dd className="font-medium text-[var(--color-text-primary)]">
                {formState.details.email}
              </dd>
            </div>
            {formState.details.company && (
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">
                  Company / Organization
                </dt>
                <dd className="font-medium text-[var(--color-text-primary)]">
                  {formState.details.company}
                </dd>
              </div>
            )}
            {formState.details.designation && (
              <div>
                <dt className="text-xs text-[var(--color-text-muted)]">Designation</dt>
                <dd className="font-medium text-[var(--color-text-primary)]">
                  {formState.details.designation}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg)] p-3.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Interested Services
          </h2>
          <ul className="mt-2.5 flex flex-col gap-1.5 text-sm">
            {selectedServices.map((service) => (
              <li key={service.id} className="text-[var(--color-text-primary)]">
                <span className="font-medium">{service.name}</span>
                <span className="text-[var(--color-text-muted)]">
                  {' '}
                  — {service.description}
                </span>
              </li>
            ))}
          </ul>

          {formState.enquiryMessage.trim() && (
            <div className="mt-3 border-t border-[var(--color-border-subtle)] pt-2.5">
              <p className="text-xs text-[var(--color-text-muted)]">Enquiry / Message</p>
              <p className="mt-0.5 text-sm text-[var(--color-text-primary)] whitespace-pre-wrap">
                {formState.enquiryMessage.trim()}
              </p>
            </div>
          )}
        </div>

        <div className="pt-1">
          <label className="flex min-h-[var(--touch-target-min)] cursor-pointer items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-3">
            <input
              type="checkbox"
              checked={formState.consentGiven}
              onChange={(e) => {
                onConsentChange(e.target.checked);
                if (consentError) setConsentError(null);
              }}
              className="mt-0.5 h-5 w-5 shrink-0 accent-[var(--color-primary)]"
            />
            <span className="text-sm text-[var(--color-text-secondary)]">
              I consent to {COMPANY_INFO.name} storing my registration details to contact me
              regarding the selected services.
            </span>
          </label>
          {consentError && (
            <p role="alert" className="mt-1.5 text-xs font-medium text-[var(--color-error)]">
              {consentError}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="inline-flex w-full min-h-[var(--touch-target-min)] items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-base font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-muted)] disabled:opacity-50 sm:w-auto sm:min-w-[120px] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full min-h-[var(--touch-target-min)] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-3 text-base font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] disabled:opacity-60 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Submitting...
            </>
          ) : (
            'Confirm & Submit Registration'
          )}
        </button>
      </div>
    </form>
  );
}
