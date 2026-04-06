import api from './axios';
import type { Unit, PaginatedResponse } from '../types';

export interface UnitPayload {
  name: string;
  symbol: string;
}

export const getUnitsApi = (
  page = 1,
  status: 'active' | 'inactive' | 'all' = 'active',
  search = ''
) =>
  api.get<PaginatedResponse<Unit>>(
    `/units?page=${page}&status=${status}&search=${encodeURIComponent(search)}`
  );

// Returns flat array of active units — for dropdowns
export const getAllUnitsApi = () =>
  api.get<Unit[]>('/units?paginate=false');

// id is now a string (MongoDB ObjectId)
export const createUnitApi = (data: UnitPayload) =>
  api.post<{ message: string; unit: Unit }>('/units', data);

export const updateUnitApi = (id: string, data: UnitPayload) =>
  api.put<{ message: string; unit: Unit }>(`/units/${id}`, data);

export const toggleUnitStatusApi = (id: string) =>
  api.patch<{ message: string; unit: Unit }>(`/units/${id}/toggle-status`);
