import api from './axios';
import type { Grn, PaginatedResponse } from '../types';

export interface GrnItemPayload {
  product_id: string;   // MongoDB ObjectId string (was number)
  quantity_received: number;
  notes?: string;
}

export interface GrnPayload {
  source: string;
  received_date: string;
  notes?: string;
  items: GrnItemPayload[];
}

export const getGrnsApi = (
  page = 1,
  status = 'all',
  search = ''
) =>
  api.get<PaginatedResponse<Grn>>(
    `/grns?page=${page}&status=${status}&search=${encodeURIComponent(search)}`
  );

// id is now a string (MongoDB ObjectId)
export const getGrnApi = (id: string) =>
  api.get<Grn>(`/grns/${id}`);

export const createGrnApi = (data: GrnPayload) =>
  api.post<{ message: string; grn: Grn }>('/grns', data);

export const updateGrnApi = (id: string, data: GrnPayload) =>
  api.put<{ message: string; grn: Grn }>(`/grns/${id}`, data);

export const confirmGrnApi = (id: string) =>
  api.patch<{ message: string; grn: Grn }>(`/grns/${id}/confirm`);
