import { useState, useEffect, useCallback } from 'react';
import * as serviceService from '../services/serviceService';
import type { AdminService, CreateServiceRequest } from '../types';

export function useServices() {
  const [services, setServices] = useState<AdminService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await serviceService.getServices();
      setServices(data);
    } catch {
      setError('Failed to load services.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetch(); }, [fetch]);

  const create = async (data: CreateServiceRequest): Promise<AdminService> => {
    const created = await serviceService.createService(data);
    setServices((prev) =>
      [...prev, created].sort((a, b) => a.name.localeCompare(b.name))
    );
    return created;
  };

  const remove = async (id: string): Promise<void> => {
    await serviceService.deleteService(id);
    setServices((prev) => prev.filter((s) => s.id !== id));
  };

  return { services, loading, error, create, remove };
}
