import api from './axios';
import type { Product, PaginatedResponse, InventoryTransaction } from '../types';

export const getProductsApi = (
  page = 1,
  search = '',
  status: 'active' | 'inactive' | 'all' = 'all',
  category?: string   // optional category filter (_id string)
) => {
  const params = new URLSearchParams({
    page: String(page),
    search,
    status,
  });
  if (category) params.set('category', category);
  return api.get<PaginatedResponse<Product>>(`/products?${params.toString()}`);
};

// Returns flat array of active products — for dropdowns
export const getAllProductsApi = () =>
  api.get<Product[]>('/products?paginate=false');

// id is now a string (MongoDB ObjectId)
export const getProductApi = (id: string) =>
  api.get<Product>(`/products/${id}`);

// Product create uses multipart/form-data for image upload
export const createProductApi = (data: FormData) =>
  api.post<{ message: string; product: Product }>('/products', data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

// Node backend uses PUT (not POST with _method=PUT like Laravel)
export const updateProductApi = (id: string, data: FormData) =>
  api.put<{ message: string; product: Product }>(`/products/${id}`, data, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const toggleProductStatusApi = (id: string) =>
  api.patch<{ message: string; product: Product }>(
    `/products/${id}/toggle-status`
  );

export const getProductHistoryApi = (id: string, page = 1) =>
  api.get<{
    product: Product;
    transactions: PaginatedResponse<InventoryTransaction>;
  }>(`/products/${id}/history?page=${page}`);

export const addStockApi = (id: string, data: { quantity: number; notes?: string }) =>
  api.post<{ message: string; product: Product }>(`/products/${id}/add-stock`, data);

export const deductStockApi = (id: string, data: { quantity: number; notes?: string }) =>
  api.post<{ message: string; product: Product }>(`/products/${id}/deduct-stock`, data);

export const bulkAddApi = (data: {
  items: { product_id: string; quantity: number }[];  // string IDs
  notes?: string;
}) => api.post<{ message: string }>('/products/bulk-add', data);

export const bulkDeductApi = (data: {
  items: { product_id: string; quantity: number }[];  // string IDs
  notes?: string;
}) => api.post<{ message: string }>('/products/bulk-deduct', data);
