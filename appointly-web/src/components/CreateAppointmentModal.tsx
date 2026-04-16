import { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import type { CreateAppointmentRequest } from '../types';

interface Service {
  id: string | number;
  name: string;
  duration: string;
  price: string;
  icon?: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: CreateAppointmentRequest) => Promise<unknown>;
  selectedService?: Service | null;
}

interface FormState {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  startTime: string;
  endTime: string;
  notes: string;
}

const empty: FormState = {
  clientName: '',
  clientEmail: '',
  clientPhone: '',
  startTime: '',
  endTime: '',
  notes: '',
};

export function CreateAppointmentModal({ isOpen, onClose, onCreate, selectedService }: Props) {
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<Partial<FormState>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setForm(empty);
    setErrors({});
    setServerError(null);
  }, [isOpen]);

  const set = (field: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = (): boolean => {
    const errs: Partial<FormState> = {};
    if (!form.clientName.trim()) errs.clientName = 'Name is required.';
    if (!form.clientEmail.trim()) errs.clientEmail = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.clientEmail)) errs.clientEmail = 'Invalid email address.';
    if (!form.startTime) errs.startTime = 'Start time is required.';
    if (!form.endTime) errs.endTime = 'End time is required.';
    else if (form.startTime && form.endTime <= form.startTime)
      errs.endTime = 'End time must be after start time.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setServerError(null);
    try {
      await onCreate({
        clientName: form.clientName.trim(),
        clientEmail: form.clientEmail.trim(),
        clientPhone: form.clientPhone.trim() || undefined,
        startTime: new Date(form.startTime).toISOString(),
        endTime: new Date(form.endTime).toISOString(),
        notes: form.notes.trim() || undefined,
      });
      onClose();
    } catch {
      setServerError('Failed to book appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Book an Appointment">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Selected service chip */}
        {selectedService && (
          <div className="flex items-center gap-3 p-3 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700">
            {selectedService.icon && <span className="text-2xl">{selectedService.icon}</span>}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300 truncate">
                {selectedService.name}
              </p>
              <p className="text-xs text-indigo-500 dark:text-indigo-400">
                {selectedService.duration} · {selectedService.price}
              </p>
            </div>
          </div>
        )}

        {serverError && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm">
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <Input
              label="Full Name"
              placeholder="Jane Smith"
              value={form.clientName}
              onChange={set('clientName')}
              error={errors.clientName}
              autoFocus
            />
          </div>
          <div className="col-span-2">
            <Input
              label="Email Address"
              type="email"
              placeholder="jane@example.com"
              value={form.clientEmail}
              onChange={set('clientEmail')}
              error={errors.clientEmail}
            />
          </div>
          <div className="col-span-2">
            <Input
              label="Phone (optional)"
              type="tel"
              placeholder="+1 555 000 0000"
              value={form.clientPhone}
              onChange={set('clientPhone')}
            />
          </div>
          <div>
            <Input
              label="Start Time"
              type="datetime-local"
              value={form.startTime}
              onChange={set('startTime')}
              error={errors.startTime}
            />
          </div>
          <div>
            <Input
              label="End Time"
              type="datetime-local"
              value={form.endTime}
              onChange={set('endTime')}
              error={errors.endTime}
            />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Notes (optional)
            </label>
            <textarea
              rows={3}
              placeholder="Any details about your visit…"
              value={form.notes}
              onChange={set('notes')}
              className="w-full px-3 py-2 rounded-lg border text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors duration-150 resize-none"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Book Appointment
          </Button>
        </div>
      </form>
    </Modal>
  );
}
