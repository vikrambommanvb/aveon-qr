import { useState, type FormEvent } from 'react';
import { ArrowRight } from 'lucide-react';
import type { DetailsValidationErrors, VisitorDetails } from '../../types/registration';
import { validateVisitorDetails } from '../../utils/validation';
import { FormField } from '../ui/FormField';

interface StepDetailsProps {
  details: VisitorDetails;
  onChange: (updated: VisitorDetails) => void;
  onNext: () => void;
}

export function StepDetails({ details, onChange, onNext }: StepDetailsProps) {
  const [errors, setErrors] = useState<DetailsValidationErrors>({});
  const [touched, setTouched] = useState(false);

  const handleFieldChange = (field: keyof VisitorDetails, value: string) => {
    const updated = { ...details, [field]: value };
    onChange(updated);
    if (touched) {
      setErrors(validateVisitorDetails(updated));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    const validationErrors = validateVisitorDetails(details);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length === 0) {
      onNext();
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-6"
    >
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Your Details
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Please enter your contact details. Fields marked with{' '}
          <span className="text-[var(--color-error)]">*</span> are required.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <FormField
          id="fullName"
          label="Full Name"
          required
          type="text"
          autoComplete="name"
          placeholder="Enter your full name"
          value={details.fullName}
          onChange={(e) => handleFieldChange('fullName', e.target.value)}
          error={errors.fullName}
        />

        <FormField
          id="mobileNumber"
          label="Mobile Number"
          required
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+91 98765 43210"
          value={details.mobileNumber}
          onChange={(e) => handleFieldChange('mobileNumber', e.target.value)}
          error={errors.mobileNumber}
        />

        <FormField
          id="email"
          label="Email Address"
          required
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="name@company.com"
          value={details.email}
          onChange={(e) => handleFieldChange('email', e.target.value)}
          error={errors.email}
        />

        <FormField
          id="company"
          label="Company / Organization"
          type="text"
          autoComplete="organization"
          placeholder="Your company or organization name"
          value={details.company}
          onChange={(e) => handleFieldChange('company', e.target.value)}
        />

        <FormField
          id="designation"
          label="Designation"
          type="text"
          autoComplete="organization-title"
          placeholder="Your role or title"
          value={details.designation}
          onChange={(e) => handleFieldChange('designation', e.target.value)}
        />
      </div>

      <div className="mt-6">
        <button
          type="submit"
          className="inline-flex w-full min-h-[var(--touch-target-min)] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-3 text-base font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] cursor-pointer"
        >
          Continue
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
