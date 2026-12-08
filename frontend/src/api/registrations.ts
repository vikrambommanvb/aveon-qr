import type { RegistrationFormState } from '../types/registration';
import { apiRequest } from './client';

export interface SubmitRegistrationResponse {
  id: number;
  full_name: string;
  created_at: string;
  duplicate_prevented: boolean;
}

export async function submitRegistration(
  formState: RegistrationFormState,
  submissionToken: string
): Promise<SubmitRegistrationResponse> {
  return apiRequest<SubmitRegistrationResponse>('/api/registrations/', {
    method: 'POST',
    body: JSON.stringify({
      full_name: formState.details.fullName.trim(),
      mobile_number: formState.details.mobileNumber.trim(),
      email: formState.details.email.trim(),
      company: formState.details.company.trim(),
      designation: formState.details.designation.trim(),
      custom_service:
        formState.selectedService === 'other-services'
          ? formState.customService.trim()
          : '',
      enquiry_message: formState.additionalNotes.trim(),
      consent_given: true,
      service_slugs: formState.selectedService ? [formState.selectedService] : [],
      submission_token: submissionToken,
    }),
  });
}
