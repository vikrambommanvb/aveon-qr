import { useCallback, useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { fetchServices, submitRegistration } from '../api/registrations';
import { PageShell } from '../components/layout/PageShell';
import { StepConfirmation } from '../components/registration/StepConfirmation';
import { StepDetails } from '../components/registration/StepDetails';
import { StepIndicator, type RegistrationStep } from '../components/registration/StepIndicator';
import { StepServices } from '../components/registration/StepServices';
import type { RegistrationFormState, ServiceItem, VisitorDetails } from '../types/registration';

const INITIAL_STATE: RegistrationFormState = {
  details: {
    fullName: '',
    mobileNumber: '',
    email: '',
    company: '',
    designation: '',
  },
  selectedServiceIds: [],
  enquiryMessage: '',
  consentGiven: false,
};

function generateToken(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function RegistrationPage() {
  const [step, setStep] = useState<RegistrationStep>(1);
  const [formState, setFormState] = useState<RegistrationFormState>(INITIAL_STATE);
  const [submissionToken, setSubmissionToken] = useState<string>(() => generateToken());

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [servicesError, setServicesError] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const loadServices = useCallback(async () => {
    setIsLoadingServices(true);
    setServicesError(null);
    try {
      const items = await fetchServices();
      setServices(items);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Failed to load services. Please try again.';
      setServicesError(message);
    } finally {
      setIsLoadingServices(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetchServices()
      .then((items) => {
        if (active) {
          setServices(items);
          setServicesError(null);
        }
      })
      .catch((err) => {
        if (active) {
          const message =
            err instanceof ApiError
              ? err.message
              : 'Failed to load services. Please try again.';
          setServicesError(message);
        }
      })
      .finally(() => {
        if (active) {
          setIsLoadingServices(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleDetailsChange = (details: VisitorDetails) => {
    setFormState((prev) => ({ ...prev, details }));
  };

  const handleToggleService = (serviceId: string) => {
    setFormState((prev) => {
      const exists = prev.selectedServiceIds.includes(serviceId);
      const selectedServiceIds = exists
        ? prev.selectedServiceIds.filter((id) => id !== serviceId)
        : [...prev.selectedServiceIds, serviceId];
      return { ...prev, selectedServiceIds };
    });
  };

  const handleEnquiryChange = (enquiryMessage: string) => {
    setFormState((prev) => ({ ...prev, enquiryMessage }));
  };

  const handleConsentChange = (consentGiven: boolean) => {
    setFormState((prev) => ({ ...prev, consentGiven }));
  };

  const handleConfirmSubmit = async () => {
    if (isSubmitting || isSubmitted) return;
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
    setIsSubmitted(false);
    setSubmitError(null);
    setStep(1);
  };

  return (
    <PageShell>
      {!isSubmitted && <StepIndicator currentStep={step} />}

      {step === 1 && (
        <StepDetails
          details={formState.details}
          onChange={handleDetailsChange}
          onNext={() => setStep(2)}
        />
      )}

      {step === 2 && (
        <StepServices
          services={services}
          isLoadingServices={isLoadingServices}
          servicesError={servicesError}
          onRetryServices={() => void loadServices()}
          selectedServiceIds={formState.selectedServiceIds}
          enquiryMessage={formState.enquiryMessage}
          onToggleService={handleToggleService}
          onEnquiryChange={handleEnquiryChange}
          onBack={() => setStep(1)}
          onNext={() => setStep(3)}
        />
      )}

      {step === 3 && (
        <StepConfirmation
          services={services}
          formState={formState}
          isSubmitting={isSubmitting}
          isSubmitted={isSubmitted}
          submitError={submitError}
          onConsentChange={handleConsentChange}
          onBack={() => {
            setSubmitError(null);
            setStep(2);
          }}
          onConfirmSubmit={() => void handleConfirmSubmit()}
          onReset={handleReset}
        />
      )}
    </PageShell>
  );
}
