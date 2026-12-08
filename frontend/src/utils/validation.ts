import type {
  RegistrationFormState,
  RegistrationValidationErrors,
} from '../types/registration';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegistrationForm(
  formState: RegistrationFormState
): RegistrationValidationErrors {
  const errors: RegistrationValidationErrors = {};
  const { details, selectedService, customService } = formState;

  if (!details.fullName.trim()) {
    errors.fullName = 'Please enter your full name.';
  } else if (details.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.';
  }

  const normalizedDigits = details.mobileNumber.replace(/[\s\-()+]/g, '');
  if (!details.mobileNumber.trim()) {
    errors.mobileNumber = 'Please enter your mobile number.';
  } else if (!/^\d{10,15}$/.test(normalizedDigits)) {
    errors.mobileNumber = 'Enter a valid mobile number (10 to 15 digits).';
  }

  if (!details.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_REGEX.test(details.email.trim())) {
    errors.email = 'Enter a valid email address.';
  }

  if (!selectedService) {
    errors.selectedService = 'Please select a service you are interested in.';
  } else if (selectedService === 'other-services' && !customService.trim()) {
    errors.customService = "Please specify the service you're interested in.";
  }

  return errors;
}
