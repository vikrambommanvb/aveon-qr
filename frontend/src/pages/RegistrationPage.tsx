import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Code2,
  LayoutGrid,
  Loader2,
  Mail,
  Phone,
  User,
} from 'lucide-react';
import { ApiError } from '../api/client';
import { submitRegistration } from '../api/registrations';
import { PageShell } from '../components/layout/PageShell';
import { FormField } from '../components/ui/FormField';
import type {
  PublicServiceChoice,
  RegistrationFormState,
  RegistrationValidationErrors,
  VisitorDetails,
} from '../types/registration';
import { validateRegistrationForm } from '../utils/validation';

const INITIAL_STATE: RegistrationFormState = {
  details: {
    fullName: '',
    mobileNumber: '',
    email: '',
    company: '',
    designation: '',
  },
  selectedService: null,
  customService: '',
  additionalNotes: '',
};

const MAX_NOTES_LENGTH = 300;

function generateToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const SERVICE_OPTIONS: {
  id: PublicServiceChoice;
  label: string;
  icon: typeof Code2;
}[] = [
  {
    id: 'software-development',
    label: 'Software Development',
    icon: Code2,
  },
  {
    id: 'other-services',
    label: 'Other Services',
    icon: LayoutGrid,
  },
];

export function RegistrationPage() {
  const [formState, setFormState] = useState<RegistrationFormState>(INITIAL_STATE);
  const [submissionToken, setSubmissionToken] = useState<string>(() => generateToken());
  const [errors, setErrors] = useState<RegistrationValidationErrors>({});
  const [touched, setTouched] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const updateState = (next: RegistrationFormState) => {
    setFormState(next);
    if (touched) {
      setErrors(validateRegistrationForm(next));
    }
  };

  const handleDetailChange = (field: keyof VisitorDetails, value: string) => {
    updateState({
      ...formState,
      details: { ...formState.details, [field]: value },
    });
  };

  const handleServiceSelect = (selectedService: PublicServiceChoice) => {
    updateState({
      ...formState,
      selectedService,
      customService: selectedService === 'software-development' ? '' : formState.customService,
    });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSubmitted) return;

    setTouched(true);
    const validationErrors = validateRegistrationForm(formState);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      await submitRegistration(formState, submissionToken);
      setIsSubmitted(true);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to submit registration. Please try again.';
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormState(INITIAL_STATE);
    setSubmissionToken(generateToken());
    setErrors({});
    setTouched(false);
    setIsSubmitted(false);
    setSubmitError(null);
  };

  const selectedServiceLabel =
    formState.selectedService === 'other-services' && formState.customService.trim()
      ? `Other Services (${formState.customService.trim()})`
      : 'Software Development';

  return (
    <PageShell>
      <div className="flex flex-col gap-4 sm:gap-5">
        {/* Hero Banner */}
        <section
          className="relative overflow-hidden rounded-[var(--radius-card)] px-5 py-6 text-white sm:px-7 sm:py-7"
          style={{
            background:
              'linear-gradient(135deg, var(--color-hero-start) 0%, var(--color-hero-end) 100%)',
          }}
        >
          {/* Subtle geometric accent */}
          <svg
            aria-hidden="true"
            viewBox="0 0 200 160"
            className="pointer-events-none absolute -right-4 top-0 h-full w-44 opacity-20"
            fill="none"
          >
            <polygon points="40,10 180,10 110,145" fill="#60A5FA" fillOpacity="0.35" />
            <polygon points="85,10 180,10 135,100" fill="#38BDF8" fillOpacity="0.25" />
          </svg>

          <div className="relative z-10 flex flex-col gap-2">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="inline-block h-[3px] w-6 rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, #38BDF8 0%, #22C55E 55%, #F97316 100%)',
                }}
              />
              <span className="text-xs font-medium tracking-wide text-white/90 sm:text-[13px]">
                Products of PSG Products
              </span>
            </div>

            <h1 className="text-[26px] font-bold leading-tight tracking-tight text-white sm:text-[30px]">
              Visitor Registration
            </h1>

            <p className="max-w-sm text-sm leading-relaxed text-white/85">
              Let&apos;s connect and explore how we can work together.
            </p>
          </div>
        </section>

        {/* Main Card */}
        {isSubmitted ? (
          <section
            aria-live="polite"
            className="rounded-[var(--radius-card)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-7"
          >
            <div className="flex flex-col items-start gap-3">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-success-bg)] text-[var(--color-success)]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--color-text-primary)]">
                  Thank you for registering
                </h2>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  Your details have been recorded. Our team at Aveon Infotech will connect
                  with you shortly.
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-[var(--radius-input)] border border-[var(--color-border-subtle)] bg-[var(--color-bg)] p-4 text-sm">
              <p className="font-semibold text-[var(--color-text-primary)]">
                {formState.details.fullName.trim()}
              </p>
              <p className="mt-0.5 text-[var(--color-text-secondary)]">
                {formState.details.mobileNumber.trim()} · {formState.details.email.trim()}
              </p>
              <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                Interested Service: {selectedServiceLabel}
              </p>
              {formState.additionalNotes.trim() && (
                <p className="mt-1 text-xs text-[var(--color-text-muted)] whitespace-pre-wrap">
                  Notes: {formState.additionalNotes.trim()}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="mt-6 inline-flex w-full min-h-[var(--touch-target-min)] items-center justify-center rounded-[var(--radius-input)] bg-[var(--color-brand-blue)] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[var(--color-brand-blue-hover)] cursor-pointer"
            >
              Register Another Visitor
            </button>
          </section>
        ) : (
          <form
            onSubmit={(e) => void handleSubmit(e)}
            noValidate
            className="rounded-[var(--radius-card)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-card)] sm:p-7"
          >
            {/* Card Header */}
            <div className="mb-5">
              <h2 className="text-lg font-bold leading-snug text-[var(--color-text-primary)] sm:text-xl">
                Registration details
              </h2>
              <p className="mt-0.5 text-xs text-[var(--color-text-muted)] sm:text-[13px]">
                Fields marked <span className="text-[var(--color-error)]">*</span> are
                required.
              </p>
            </div>

            {submitError && (
              <div
                role="alert"
                className="mb-4 rounded-[var(--radius-input)] border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-error)]"
              >
                {submitError}
              </div>
            )}

            <div className="flex flex-col gap-4">
              <FormField
                id="fullName"
                label="Full Name"
                required
                inputRadius="input"
                leadingIcon={<User className="h-4 w-4" />}
                type="text"
                autoComplete="name"
                placeholder="Enter your full name"
                value={formState.details.fullName}
                onChange={(e) => handleDetailChange('fullName', e.target.value)}
                error={errors.fullName}
              />

              <FormField
                id="mobileNumber"
                label="Mobile Number"
                required
                inputRadius="input"
                leadingIcon={<Phone className="h-4 w-4" />}
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="Enter your mobile number"
                value={formState.details.mobileNumber}
                onChange={(e) => handleDetailChange('mobileNumber', e.target.value)}
                error={errors.mobileNumber}
              />

              <FormField
                id="email"
                label="Email Address"
                required
                inputRadius="input"
                leadingIcon={<Mail className="h-4 w-4" />}
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="Enter your email address"
                value={formState.details.email}
                onChange={(e) => handleDetailChange('email', e.target.value)}
                error={errors.email}
              />

              {/* Interested Services */}
              <fieldset className="flex flex-col gap-2.5 pt-0.5">
                <legend className="mb-1.5 text-sm font-semibold text-[var(--color-text-primary)]">
                  Interested Services
                  <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                    *
                  </span>
                </legend>

                {SERVICE_OPTIONS.map(({ id, label, icon: Icon }) => {
                  const isSelected = formState.selectedService === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleServiceSelect(id)}
                      className={`flex w-full min-h-[50px] items-center justify-between gap-3 rounded-[var(--radius-input)] border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[1.5px] border-[var(--color-border-selected)] bg-[var(--color-surface-selected)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)]'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon
                          className="h-4 w-4 shrink-0 text-[var(--color-brand-accent)]"
                          aria-hidden="true"
                        />
                        <span className="text-[15px] font-medium text-[var(--color-text-primary)]">
                          {label}
                        </span>
                      </span>

                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isSelected
                            ? 'border-[var(--color-brand-accent)] bg-white'
                            : 'border-[var(--color-border)] bg-white'
                        }`}
                      >
                        {isSelected && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[var(--color-brand-accent)]" />
                        )}
                      </span>
                    </button>
                  );
                })}

                {errors.selectedService && (
                  <p
                    role="alert"
                    className="text-xs font-medium text-[var(--color-error)]"
                  >
                    {errors.selectedService}
                  </p>
                )}
              </fieldset>

              {/* Conditional Textarea when Other Services is selected */}
              {formState.selectedService === 'other-services' && (
                <div className="flex flex-col gap-1.5 pt-0.5">
                  <label
                    htmlFor="customService"
                    className="text-sm font-semibold text-[var(--color-text-primary)]"
                  >
                    Please specify the service you&apos;re interested in
                    <span className="ml-1 text-[var(--color-error)]" aria-hidden="true">
                      *
                    </span>
                  </label>

                  <textarea
                    id="customService"
                    rows={3}
                    maxLength={255}
                    required
                    aria-invalid={Boolean(errors.customService)}
                    aria-describedby={errors.customService ? 'customService-error' : undefined}
                    placeholder="e.g. IT consulting, cloud solutions"
                    value={formState.customService}
                    onChange={(e) =>
                      updateState({ ...formState, customService: e.target.value })
                    }
                    className={`w-full rounded-[var(--radius-input)] border bg-[var(--color-surface)] px-3.5 py-2.5 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] break-words transition-colors focus:outline-none ${
                      errors.customService
                        ? 'border-[var(--color-error)] focus:border-[var(--color-error)]'
                        : 'border-[var(--color-border)] focus:border-[var(--color-border-focus)]'
                    }`}
                  />

                  {errors.customService && (
                    <p
                      id="customService-error"
                      role="alert"
                      className="text-xs font-medium text-[var(--color-error)]"
                    >
                      {errors.customService}
                    </p>
                  )}
                </div>
              )}

              {/* Additional Notes */}
              <div className="flex flex-col gap-1.5 pt-0.5">
                <label
                  htmlFor="additionalNotes"
                  className="text-sm font-semibold text-[var(--color-text-primary)]"
                >
                  Additional notes
                  <span className="ml-1.5 text-xs font-normal text-[var(--color-text-muted)]">
                    (optional)
                  </span>
                </label>

                <textarea
                  id="additionalNotes"
                  rows={3}
                  maxLength={MAX_NOTES_LENGTH}
                  placeholder="Any additional requirements or instructions?"
                  value={formState.additionalNotes}
                  onChange={(e) =>
                    updateState({ ...formState, additionalNotes: e.target.value })
                  }
                  className="w-full rounded-[var(--radius-input)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] break-words transition-colors focus:border-[var(--color-border-focus)] focus:outline-none"
                />

                <div className="text-right text-xs text-[var(--color-text-muted)]">
                  {formState.additionalNotes.length}/{MAX_NOTES_LENGTH}
                </div>
              </div>
            </div>

            <div className="mt-5">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex w-full min-h-[var(--touch-target-min)] items-center justify-center gap-2 rounded-[var(--radius-input)] bg-[var(--color-brand-blue)] px-5 py-3 text-base font-semibold text-white transition-colors hover:bg-[var(--color-brand-blue-hover)] disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Submit Registration
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </PageShell>
  );
}
