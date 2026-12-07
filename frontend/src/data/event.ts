import type { ServiceItem } from '../types/registration';

export const COMPANY_INFO = {
  name: 'Aveon Infotech',
  website: 'https://aveoninfotech.com',
  email: 'contact@aveoninfotech.com',
  phone: '+91 87540 06483',
} as const;

export const EVENT_INFO = {
  name: 'PRODUCTS OF PSG PRODUCTS 2026',
  description: 'The Largest Alumni Enterprise Exhibition.',
  dates: '9–13 December 2026',
  venue: 'CODISSIA Trade Fair Complex, Coimbatore, India',
} as const;

/**
 * Existing services from Aveon Infotech (aveoninfotech.com -> Services).
 * Do not add or invent services outside this list.
 */
export const AVEON_SERVICES: ServiceItem[] = [
  {
    id: 'process-automation',
    name: 'Process Automation',
    description: 'Workflow Automation',
    category: 'BUILD',
  },
  {
    id: 'mobile-app-development',
    name: 'Mobile App Development',
    description: 'iOS & Android Apps',
    category: 'BUILD',
  },
  {
    id: 'custom-software-development',
    name: 'Custom Software Development',
    description: 'Bespoke Development',
    category: 'BUILD',
  },
  {
    id: 'order-management-system',
    name: 'Order Management System',
    description: 'Orders & Procurement',
    category: 'OPERATIONS',
  },
  {
    id: 'warehouse-management-system',
    name: 'Warehouse Management System',
    description: 'Inventory & Logistics',
    category: 'OPERATIONS',
  },
  {
    id: 'offshore-team',
    name: 'Offshore Team',
    description: 'Dedicated Dev Teams',
    category: 'OPERATIONS',
  },
];
