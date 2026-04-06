import api from './axios';
import type { AuthResponse, User } from '../types';

interface LoginPayload {
  email: string;
  password: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

// Node/Express routes are under /auth/* instead of /* at root
export const loginApi = (data: LoginPayload) =>
  api.post<AuthResponse>('/auth/login', data);

export const registerApi = (data: RegisterPayload) =>
  api.post<AuthResponse>('/auth/register', data);

export const logoutApi = () =>
  api.post('/auth/logout');

export const getMeApi = () =>
  api.get<{ user: User }>('/auth/me');
