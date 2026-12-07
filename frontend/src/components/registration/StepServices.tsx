import { useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Loader2, RefreshCw } from 'lucide-react';
import type { ServiceCategory, ServiceItem } from '../../types/registration';

interface StepServicesProps {
  services: ServiceItem[];
  isLoadingServices: boolean;
  servicesError: string | null;
  onRetryServices: () => void;
  selectedServiceIds: string[];
  enquiryMessage: string;
  onToggleService: (serviceId: string) => void;
  onEnquiryChange: (message: string) => void;
  onBack: () => void;
  onNext: () => void;
}

const CATEGORIES: ServiceCategory[] = ['BUILD', 'OPERATIONS'];

export function StepServices({
  services,
  isLoadingServices,
  servicesError,
  onRetryServices,
  selectedServiceIds,
  enquiryMessage,
  onToggleService,
  onEnquiryChange,
  onBack,
  onNext,
}: StepServicesProps) {
  const [selectionError, setSelectionError] = useState<string | null>(null);

  const servicesByCategory = (category: ServiceCategory): ServiceItem[] =>
    services.filter((service) => service.category === category);

  const handleToggle = (serviceId: string) => {
    onToggleService(serviceId);
    if (selectionError) {
      setSelectionError(null);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (selectedServiceIds.length === 0) {
      setSelectionError('Please select at least one service you are interested in.');
      return;
    }
    onNext();
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-sm)] sm:p-6"
    >
      <div className="mb-5">
        <h1 className="text-xl font-semibold text-[var(--color-text-primary)]">
          Interested Services
        </h1>
        <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
          Select one or more Aveon Infotech services you would like to know more about.
        </p>
      </div>

      {selectionError && (
        <div
          role="alert"
          className="mb-4 rounded-[var(--radius-md)] border border-[var(--color-error-border)] bg-[var(--color-error-bg)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-error)]"
        >
          {selectionError}
        </div>
      )}

      <div className="flex flex-col gap-5">
        {isLoadingServices && (
          <div className="flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-border-subtle)] bg-[var(--color-bg)] px-4 py-6 text-sm text-[var(--color-text-secondary)]">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Loading Aveon Infotech services...
          </div>
        )}

        {!isLoadingServices && servicesError && (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-[var(--radius-md)] border border-[var(--color-error-border)] bg-[var(--color-error-bg)] p-4 text-sm text-[var(--color-error)]"
          >
            <p className="font-medium">{servicesError}</p>
            <button
              type="button"
              onClick={onRetryServices}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-error-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-primary)] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </button>
          </div>
        )}

        {!isLoadingServices &&
          !servicesError &&
          CATEGORIES.map((category) => {
            const categoryServices = servicesByCategory(category);
            if (categoryServices.length === 0) return null;
            return (
              <fieldset key={category} className="flex flex-col gap-2.5">
                <legend className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
                  {category}
                </legend>
                {categoryServices.map((service) => {
                  const isSelected = selectedServiceIds.includes(service.id);
                  return (
                    <button
                      key={service.id}
                      type="button"
                      role="checkbox"
                      aria-checked={isSelected}
                      onClick={() => handleToggle(service.id)}
                      className={`flex w-full min-h-[var(--touch-target-min)] items-center justify-between gap-3 rounded-[var(--radius-md)] border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-[var(--color-border-selected)] bg-[var(--color-surface-selected)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-surface-muted)]'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="text-base font-medium text-[var(--color-text-primary)]">
                          {service.name}
                        </span>
                        <span className="text-sm text-[var(--color-text-muted)]">
                          {service.description}
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border transition-colors ${
                          isSelected
                            ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                            : 'border-[var(--color-border)] bg-[var(--color-surface)]'
                        }`}
                      >
                        {isSelected && <Check className="h-4 w-4" />}
                      </span>
                    </button>
                  );
                })}
              </fieldset>
            );
          })}

        <div className="flex flex-col gap-1.5 pt-1">
          <label
            htmlFor="enquiryMessage"
            className="text-sm font-medium text-[var(--color-text-primary)]"
          >
            Enquiry / Message
            <span className="ml-1.5 text-xs font-normal text-[var(--color-text-muted)]">
              (Optional)
            </span>
          </label>
          <textarea
            id="enquiryMessage"
            rows={3}
            placeholder="Share any specific requirement or question..."
            value={enquiryMessage}
            onChange={(e) => onEnquiryChange(e.target.value)}
            className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-base text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-border-focus)] focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex w-full min-h-[var(--touch-target-min)] items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-base font-medium text-[var(--color-text-primary)] transition-colors hover:bg-[var(--color-surface-muted)] sm:w-auto sm:min-w-[120px] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back
        </button>

        <button
          type="submit"
          className="inline-flex w-full min-h-[var(--touch-target-min)] items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-3 text-base font-medium text-[var(--color-primary-contrast)] transition-colors hover:bg-[var(--color-primary-hover)] cursor-pointer"
        >
          Review &amp; Confirm
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}
