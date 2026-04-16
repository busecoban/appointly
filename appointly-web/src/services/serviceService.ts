import api from './api';
import type { AdminService, CreateServiceRequest } from '../types';

export const getServices = (): Promise<AdminService[]> =>
  api.get<AdminService[]>('/api/services').then((r) => r.data);

export const createService = (data: CreateServiceRequest): Promise<AdminService> =>
  api.post<AdminService>('/api/services', data).then((r) => r.data);

export const deleteService = (id: string): Promise<void> =>
  api.delete(`/api/services/${id}`).then(() => undefined);
