import api from './api';
import type { PublicTenant, CreateAppointmentRequest, Appointment } from '../types';

export const getTenant = (slug: string): Promise<PublicTenant> =>
  api.get<PublicTenant>(`/api/public/${slug}`).then((r) => r.data);

export const createPublicAppointment = (
  slug: string,
  data: CreateAppointmentRequest
): Promise<Appointment> =>
  api.post<Appointment>(`/api/public/${slug}/appointments`, data).then((r) => r.data);
