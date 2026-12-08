export type ServiceCategory = 'BUILD' | 'OPERATIONS';

export interface ServiceItem {
  id: string;
  name: string;
  description: string;
  category: ServiceCategory;
}

export type PublicServiceChoice = 'software-development' | 'other-services';

export interface VisitorDetails {
  fullName: string;
  mobileNumber: string;
  email: string;
  company: string;
  designation: string;
}

export interface RegistrationFormState {
  details: VisitorDetails;
  selectedService: PublicServiceChoice;
  customService: string;
  additionalNotes: string;
}

export interface RegistrationValidationErrors {
  fullName?: string;
  mobileNumber?: string;
  email?: string;
  customService?: string;
}
