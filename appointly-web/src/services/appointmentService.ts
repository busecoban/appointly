import api from './api';
import type { Appointment, CreateAppointmentRequest } from '../types';

export const getAppointments = (params?: {
  from?: string;
  to?: string;
}): Promise<Appointment[]> =>
  api.get<Appointment[]>('/api/appointments', { params }).then((r) => r.data);

export const createAppointment = (
  data: CreateAppointmentRequest
): Promise<Appointment> =>
  api.post<Appointment>('/api/appointments', data).then((r) => r.data);

export const confirmAppointment = (id: string): Promise<void> =>
  api.put(`/api/appointments/${id}/confirm`).then(() => undefined);

export const cancelAppointment = (id: string): Promise<void> =>
  api.delete(`/api/appointments/${id}`).then(() => undefined);
