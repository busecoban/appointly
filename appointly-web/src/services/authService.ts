import api from './api';
import type { AuthResponse } from '../types';

export const register = (data: {
  tenantName: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): Promise<AuthResponse> =>
  api.post<AuthResponse>('/api/auth/register', data).then((r) => r.data);

export const login = (data: {
  email: string;
  password: string;
}): Promise<AuthResponse> =>
  api.post<AuthResponse>('/api/auth/login', data).then((r) => r.data);
