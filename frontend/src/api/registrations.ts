import type { RegistrationFormState, ServiceCategory, ServiceItem } from '../types/registration';
import { apiRequest } from './client';

interface ApiServiceDto {
  id: number;
  slug: string;
  name: string;
  description: string;
  category: ServiceCategory;
}

interface ServiceListResponse {
  services: ApiServiceDto[];
}

export interface SubmitRegistrationResponse {
  id: number;
  full_name: string;
  created_at: string;
  duplicate_prevented: boolean;
}

export async function fetchServices(): Promise<ServiceItem[]> {
  const data = await apiRequest<ServiceListResponse>('/api/services/', {
    method: 'GET',
  });
  return data.services.map((item) => ({
    id: item.slug,
    name: item.name,
    description: item.description,
    category: item.category,
  }));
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
      enquiry_message: formState.enquiryMessage.trim(),
      consent_given: formState.consentGiven,
      service_slugs: formState.selectedServiceIds,
      submission_token: submissionToken,
    }),
  });
}
