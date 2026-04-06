import api from './axios';
import type { StockIssue, PaginatedResponse } from '../types';

export interface StockIssueItemPayload {
  product_id: string;   // MongoDB ObjectId string (was number)
  quantity_issued: number;
  notes?: string;
}

export interface StockIssuePayload {
  issued_to: string;
  issue_date: string;
  notes?: string;
  items: StockIssueItemPayload[];
}

export const getStockIssuesApi = (
  page = 1,
  status = 'all',
  search = ''
) =>
  api.get<PaginatedResponse<StockIssue>>(
    `/stock-issues?page=${page}&status=${status}&search=${encodeURIComponent(search)}`
  );

// id is now a string (MongoDB ObjectId)
export const getStockIssueApi = (id: string) =>
  api.get<StockIssue>(`/stock-issues/${id}`);

export const createStockIssueApi = (data: StockIssuePayload) =>
  api.post<{ message: string; issue: StockIssue }>('/stock-issues', data);

export const updateStockIssueApi = (id: string, data: StockIssuePayload) =>
  api.put<{ message: string; issue: StockIssue }>(`/stock-issues/${id}`, data);

export const confirmStockIssueApi = (id: string) =>
  api.patch<{ message: string; issue: StockIssue }>(
    `/stock-issues/${id}/confirm`
  );
