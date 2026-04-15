import { useState, useEffect, useCallback } from 'react';
import * as appointmentService from '../services/appointmentService';
import type { Appointment, CreateAppointmentRequest } from '../types';

export function useAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await appointmentService.getAppointments();
      setAppointments(data);
    } catch {
      setError('Failed to load appointments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const create = async (data: CreateAppointmentRequest) => {
    const created = await appointmentService.createAppointment(data);
    setAppointments((prev) =>
      [...prev, created].sort(
        (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
      )
    );
    return created;
  };

  const confirm = async (id: string) => {
    await appointmentService.confirmAppointment(id);
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Confirmed' as const } : a))
    );
  };

  const cancel = async (id: string) => {
    await appointmentService.cancelAppointment(id);
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'Cancelled' as const } : a))
    );
  };

  return { appointments, loading, error, refresh: fetch, create, confirm, cancel };
}
