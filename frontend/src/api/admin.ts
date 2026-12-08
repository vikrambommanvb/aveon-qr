import type { ServiceCategory } from '../types/registration';
import {
  API_BASE_URL,
  ApiError,
  apiRequest,
  clearAdminToken,
  getAdminToken,
  setAdminToken,
} from './client';

export interface AdminUser {
  username: string;
  email: string;
  full_name: string;
}

export interface AdminLoginResponse {
  token: string;
  user: AdminUser;
}

export interface AdminVisitorService {
  id: number;
  slug: string;
  name: string;
  description: string;
  category: ServiceCategory;
}

export interface AdminVisitorRecord {
  id: number;
  full_name: string;
  mobile_number: string;
  email: string;
  company: string;
  designation: string;
  custom_service: string;
  enquiry_message: string;
  consent_given: boolean;
  created_at: string;
  services: AdminVisitorService[];
}

export interface AdminServiceCount extends AdminVisitorService {
  visitor_count: number;
}

export interface AdminSummaryResponse {
  total_visitors: number;
  software_dev_visitors: number;
  other_services_visitors: number;
  notes_visitors: number;
  build_visitors: number;
  operations_visitors: number;
  multi_service_visitors: number;
  services: AdminServiceCount[];
  recent_visitors: AdminVisitorRecord[];
}

export interface AdminVisitorListResponse {
  total_count: number;
  filtered_count: number;
  page: number;
  page_size: number;
  total_pages: number;
  visitors: AdminVisitorRecord[];
}

export interface VisitorFilterParams {
  search?: string;
  category?: ServiceCategory | '';
  service?: string;
  sort?: 'newest' | 'oldest';
  page?: number;
  pageSize?: number;
}

function buildFilterQuery(filters: VisitorFilterParams, includePaging = false): string {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.category) params.set('category', filters.category);
  if (filters.service) params.set('service', filters.service);
  if (filters.sort) params.set('sort', filters.sort);
  if (includePaging) {
    if (filters.page) params.set('page', String(filters.page));
    if (filters.pageSize) params.set('page_size', String(filters.pageSize));
  }
  const query = params.toString();
  return query ? `?${query}` : '';
}

export async function adminLogin(
  username: string,
  password: string
): Promise<AdminLoginResponse> {
  const data = await apiRequest<AdminLoginResponse>('/api/admin/login/', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  setAdminToken(data.token);
  return data;
}

export async function adminLogout(): Promise<void> {
  try {
    await apiRequest('/api/admin/logout/', { method: 'POST' });
  } finally {
    clearAdminToken();
  }
}

export async function fetchAdminMe(): Promise<AdminUser> {
  return apiRequest<AdminUser>('/api/admin/me/', { method: 'GET' });
}

export async function fetchAdminSummary(): Promise<AdminSummaryResponse> {
  return apiRequest<AdminSummaryResponse>('/api/admin/summary/', { method: 'GET' });
}

export async function fetchAdminVisitors(
  filters: VisitorFilterParams = {}
): Promise<AdminVisitorListResponse> {
  const query = buildFilterQuery(filters, true);
  return apiRequest<AdminVisitorListResponse>(`/api/admin/visitors/${query}`, {
    method: 'GET',
  });
}

export async function exportVisitorsCsv(
  filters: VisitorFilterParams = {}
): Promise<void> {
  const query = buildFilterQuery(filters, false);
  const url = `${API_BASE_URL}/api/admin/visitors/export/${query}`;

  const token = getAdminToken();
  const response = await fetch(url, {
    method: 'GET',
    headers: token ? { Authorization: `Token ${token}` } : {},
    credentials: 'include',
  });

  if (!response.ok) {
    throw new ApiError('Failed to export CSV.', response.status);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = 'aveon-psg2026-visitors.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
