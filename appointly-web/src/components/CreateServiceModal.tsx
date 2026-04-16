import { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import type { CreateServiceRequest, AdminService } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: CreateServiceRequest) => Promise<AdminService>;
}

interface FormState {
  name: string;
  description: string;
  durationMinutes: string;
  price: string;
}

interface FormErrors {
  name?: string;
  durationMinutes?: string;
  price?: string;
}

const empty: FormState = { name: '', description: '', durationMinutes: '', price: '' };

export function CreateServiceModal({ isOpen, onClose, onCreate }: Props) {
  const [form, setForm] = useState<FormState>(empty);
  const [errors, setErrors] = useState<FormErrors>({});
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
    const errs: FormErrors = {};
    if (!form.name.trim()) errs.name = 'Name is required.';
    const dur = Number(form.durationMinutes);
    if (!form.durationMinutes || isNaN(dur) || dur <= 0)
      errs.durationMinutes = 'Duration must be a positive number.';
    const price = Number(form.price);
    if (form.price === '' || isNaN(price) || price < 0)
      errs.price = 'Price must be 0 or greater.';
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
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        durationMinutes: Number(form.durationMinutes),
        price: Number(form.price),
      });
      onClose();
    } catch {
      setServerError('Failed to create service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Service">
      <form onSubmit={handleSubmit} className="space-y-4">
        {serverError && (
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm">
            {serverError}
          </div>
        )}

        <Input
          label="Service Name"
          placeholder="e.g. General Consultation"
          value={form.name}
          onChange={set('name')}
          error={errors.name}
          autoFocus
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Description (optional)
          </label>
          <textarea
            rows={3}
            placeholder="Briefly describe what this service includes…"
            value={form.description}
            onChange={set('description')}
            className="w-full px-3 py-2 rounded-lg border text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors duration-150 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Duration (minutes)"
            type="number"
            min="1"
            placeholder="30"
            value={form.durationMinutes}
            onChange={set('durationMinutes')}
            error={errors.durationMinutes}
          />
          <Input
            label="Price ($)"
            type="number"
            min="0"
            step="0.01"
            placeholder="60.00"
            value={form.price}
            onChange={set('price')}
            error={errors.price}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            Add Service
          </Button>
        </div>
      </form>
    </Modal>
  );
}
