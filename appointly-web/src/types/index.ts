export interface AuthResponse {
  token: string;
  expiresAt: string;
  userId: string;
  tenantId: string;
  role: string;
  email: string;
  tenantName: string;
}

export interface Appointment {
  id: string;
  tenantId: string;
  serviceId: string | null;
  staffUserId: string | null;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  startTime: string;
  endTime: string;
  status: 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed' | 'NoShow';
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Admin service types ──────────────────────────────────────────────────────
export interface AdminService {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  price: number;
  isActive: boolean;
}

export interface CreateServiceRequest {
  name: string;
  description?: string;
  durationMinutes: number;
  price: number;
}

// ─── Public API types ─────────────────────────────────────────────────────────
export interface PublicService {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  price: number;
}

export interface PublicTenant {
  name: string;
  slug: string;
  tagline: string | null;
  contactEmail: string | null;
  phone: string | null;
  address: string | null;
  workingHours: string | null;
  services: PublicService[];
}

// ─── Appointment creation ─────────────────────────────────────────────────────
export interface CreateAppointmentRequest {
  serviceId?: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  startTime: string;
  endTime: string;
  staffUserId?: string;
  notes?: string;
}
