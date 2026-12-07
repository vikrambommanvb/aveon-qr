export type ServiceCategory = 'BUILD' | 'OPERATIONS';

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  category: ServiceCategory;
}

export interface VisitorDetails {
  fullName: string;
  mobileNumber: string;
  email: string;
  company: string;
  designation: string;
}

export interface RegistrationFormState {
  details: VisitorDetails;
  selectedServiceIds: string[];
  enquiryMessage: string;
  consentGiven: boolean;
}

export interface DetailsValidationErrors {
  fullName?: string;
  mobileNumber?: string;
  email?: string;
}
