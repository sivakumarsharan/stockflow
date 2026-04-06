import api from './axios';
import type { Category, PaginatedResponse } from '../types';

export interface CategoryPayload {
  name: string;
  description?: string;
}

export const getCategoriesApi = (
  page = 1,
  status: 'active' | 'inactive' | 'all' = 'active',
  search = ''
) =>
  api.get<PaginatedResponse<Category>>(
    `/categories?page=${page}&status=${status}&search=${encodeURIComponent(search)}`
  );

// Returns flat array of active categories — for dropdowns
export const getAllCategoriesApi = () =>
  api.get<Category[]>('/categories?paginate=false');

export const createCategoryApi = (data: CategoryPayload) =>
  api.post<{ message: string; category: Category }>('/categories', data);

export const updateCategoryApi = (id: string, data: CategoryPayload) =>
  api.put<{ message: string; category: Category }>(`/categories/${id}`, data);

export const toggleCategoryStatusApi = (id: string) =>
  api.patch<{ message: string; category: Category }>(`/categories/${id}/toggle-status`);
