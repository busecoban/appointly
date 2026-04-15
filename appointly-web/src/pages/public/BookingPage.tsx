import { useState, useEffect, type FormEvent } from 'react';
import { useParams } from 'react-router-dom';
import * as publicService from '../../services/publicService';
import type { PublicTenant, PublicService } from '../../types';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(price);
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
}

// ─── Booking form state ───────────────────────────────────────────────────────
interface BookingForm {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  serviceId: string;
  date: string;
  startTime: string;
  notes: string;
}

const emptyForm: BookingForm = {
  clientName: '',
  clientEmail: '',
  clientPhone: '',
  serviceId: '',
  date: '',
  startTime: '',
  notes: '',
};

type FormErrors = Partial<Record<keyof BookingForm, string>>;

// ─── Component ────────────────────────────────────────────────────────────────
export default function BookingPage() {
  const { slug } = useParams<{ slug: string }>();

  const [tenant, setTenant] = useState<PublicTenant | null>(null);
  const [pageState, setPageState] = useState<'loading' | 'not-found' | 'ready' | 'confirmed'>('loading');

  const [form, setForm] = useState<BookingForm>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) { setPageState('not-found'); return; }

    publicService.getTenant(slug)
      .then((data) => {
        setTenant(data);
        setPageState('ready');
      })
      .catch(() => setPageState('not-found'));
  }, [slug]);

  const set = (field: keyof BookingForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    };

  const selectedService: PublicService | undefined = tenant?.services.find(
    (s) => s.id === form.serviceId
  );

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!form.clientName.trim()) errs.clientName = 'Name is required.';
    if (!form.clientEmail.trim()) errs.clientEmail = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.clientEmail)) errs.clientEmail = 'Invalid email.';
    if (!form.serviceId) errs.serviceId = 'Please select a service.';
    if (!form.date) errs.date = 'Date is required.';
    if (!form.startTime) errs.startTime = 'Time is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || !slug || !selectedService) return;

    setSubmitting(true);
    setServerError(null);

    const startDateTime = new Date(`${form.date}T${form.startTime}`);
    const endDateTime = new Date(
      startDateTime.getTime() + selectedService.durationMinutes * 60_000
    );

    try {
      await publicService.createPublicAppointment(slug, {
        clientName: form.clientName.trim(),
        clientEmail: form.clientEmail.trim(),
        clientPhone: form.clientPhone.trim() || undefined,
        serviceId: form.serviceId || undefined,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        notes: form.notes.trim() || undefined,
      });
      setPageState('confirmed');
    } catch {
      setServerError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (pageState === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400">
          <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span>Loading…</span>
        </div>
      </div>
    );
  }

  // ── Not found ────────────────────────────────────────────────────────────────
  if (pageState === 'not-found' || !tenant) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="text-6xl mb-6">🔍</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Page not found
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            We couldn't find a booking page for <strong>/{slug}</strong>. Double-check the link and try again.
          </p>
        </div>
      </div>
    );
  }

  // ── Confirmed ────────────────────────────────────────────────────────────────
  if (pageState === 'confirmed') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3">
            You're booked!
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-2">
            Your appointment at <strong className="text-gray-700 dark:text-gray-300">{tenant.name}</strong> has been received.
          </p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mb-10">
            The team will confirm your booking shortly.
          </p>
          <button
            onClick={() => {
              setForm(emptyForm);
              setErrors({});
              setServerError(null);
              setPageState('ready');
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition"
          >
            Book another appointment
          </button>
        </div>
      </div>
    );
  }

  // ── Ready — main booking page ────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">

      {/* ── Navbar ─────────────────────────────────────────────────────────── */}
      <header className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 sticky top-0 z-40">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex items-center h-16 gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <span className="font-black text-indigo-600 dark:text-indigo-400 text-lg tracking-tight">
            {tenant.name}
          </span>
        </div>
      </header>

      {/* ── Hero ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 dark:from-indigo-900 dark:via-indigo-900 dark:to-purple-950 text-white">
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-24 -left-12 w-64 h-64 rounded-full bg-white/5 pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-4 tracking-tight">
            Book at {tenant.name}
          </h1>
          <p className="text-indigo-100 text-lg max-w-xl mx-auto">
            Pick a service, choose a time, and you're done — no account needed.
          </p>
        </div>
      </section>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-12">

        {/* ── Services ─────────────────────────────────────────────────────── */}
        {tenant.services.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              Our Services
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {tenant.services.map((svc) => (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => {
                    setForm((prev) => ({ ...prev, serviceId: svc.id }));
                    setErrors((prev) => ({ ...prev, serviceId: undefined }));
                    document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={[
                    'text-left p-5 rounded-xl border-2 transition-all duration-150',
                    'hover:border-indigo-400 hover:shadow-md',
                    form.serviceId === svc.id
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800',
                  ].join(' ')}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className={[
                        'font-semibold text-sm leading-tight mb-1',
                        form.serviceId === svc.id
                          ? 'text-indigo-700 dark:text-indigo-300'
                          : 'text-gray-900 dark:text-white',
                      ].join(' ')}>
                        {svc.name}
                      </p>
                      {svc.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">
                          {svc.description}
                        </p>
                      )}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-indigo-600 dark:text-indigo-400 text-sm">
                        {formatPrice(svc.price)}
                      </p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                        {formatDuration(svc.durationMinutes)}
                      </p>
                    </div>
                  </div>
                  {form.serviceId === svc.id && (
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      Selected
                    </div>
                  )}
                </button>
              ))}
            </div>
            {errors.serviceId && (
              <p className="mt-2 text-xs text-red-500 dark:text-red-400">{errors.serviceId}</p>
            )}
          </section>
        )}

        {/* ── Booking form ─────────────────────────────────────────────────── */}
        <section id="booking-form">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Your Details
          </h2>

          <form
            onSubmit={handleSubmit}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 sm:p-8 space-y-6"
          >
            {serverError && (
              <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm flex items-center gap-3">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {serverError}
              </div>
            )}

            {/* Service summary (if selected) */}
            {selectedService && (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700">
                <div className="w-9 h-9 rounded-lg bg-indigo-100 dark:bg-indigo-800 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300 truncate">
                    {selectedService.name}
                  </p>
                  <p className="text-xs text-indigo-500 dark:text-indigo-400">
                    {formatDuration(selectedService.durationMinutes)} · {formatPrice(selectedService.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, serviceId: '' }))}
                  className="text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors text-xs underline flex-shrink-0"
                >
                  Change
                </button>
              </div>
            )}

            {/* If no services, show dropdown */}
            {tenant.services.length === 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Service
                </label>
                <p className="text-sm text-gray-400 dark:text-gray-500 italic">
                  No services are currently available for booking.
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <FormField label="Full Name" error={errors.clientName} required>
                <input
                  type="text"
                  placeholder="Jane Smith"
                  value={form.clientName}
                  onChange={set('clientName')}
                  autoFocus
                  className={inputCls(!!errors.clientName)}
                />
              </FormField>

              <FormField label="Email Address" error={errors.clientEmail} required>
                <input
                  type="email"
                  placeholder="jane@example.com"
                  value={form.clientEmail}
                  onChange={set('clientEmail')}
                  className={inputCls(!!errors.clientEmail)}
                />
              </FormField>

              <FormField label="Phone (optional)" className="sm:col-span-2">
                <input
                  type="tel"
                  placeholder="+1 555 000 0000"
                  value={form.clientPhone}
                  onChange={set('clientPhone')}
                  className={inputCls(false)}
                />
              </FormField>

              <FormField label="Date" error={errors.date} required>
                <input
                  type="date"
                  value={form.date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={set('date')}
                  className={inputCls(!!errors.date)}
                />
              </FormField>

              <FormField label="Start Time" error={errors.startTime} required>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={set('startTime')}
                  className={inputCls(!!errors.startTime)}
                />
              </FormField>

              {selectedService && form.date && form.startTime && (
                <div className="sm:col-span-2">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Your appointment will end at{' '}
                    <strong className="text-gray-700 dark:text-gray-300">
                      {(() => {
                        const start = new Date(`${form.date}T${form.startTime}`);
                        const end = new Date(start.getTime() + selectedService.durationMinutes * 60_000);
                        return end.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                      })()}
                    </strong>
                    {' '}({formatDuration(selectedService.durationMinutes)}).
                  </p>
                </div>
              )}

              <FormField label="Notes (optional)" className="sm:col-span-2">
                <textarea
                  rows={3}
                  placeholder="Anything you'd like us to know before your visit…"
                  value={form.notes}
                  onChange={set('notes')}
                  className="w-full px-3 py-2 rounded-lg border text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-none"
                />
              </FormField>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || tenant.services.length === 0}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl transition shadow-lg shadow-indigo-500/20"
              >
                {submitting && (
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                )}
                {submitting ? 'Booking…' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </section>
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 mt-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between gap-4 text-sm text-gray-400 dark:text-gray-500">
          <span>© {new Date().getFullYear()} {tenant.name}</span>
          <span className="text-xs">
            Powered by <span className="text-indigo-500 font-semibold">Appointly</span>
          </span>
        </div>
      </footer>
    </div>
  );
}

// ─── Shared form helpers ──────────────────────────────────────────────────────
function inputCls(hasError: boolean): string {
  return [
    'w-full px-3 py-2 rounded-lg border text-sm',
    'bg-white dark:bg-gray-700 text-gray-900 dark:text-white',
    'placeholder-gray-400 dark:placeholder-gray-500',
    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
    'transition-colors duration-150',
    hasError
      ? 'border-red-400 dark:border-red-500'
      : 'border-gray-300 dark:border-gray-600',
  ].join(' ');
}

interface FormFieldProps {
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

function FormField({ label, error, required, className = '', children }: FormFieldProps) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500 dark:text-red-400">{error}</p>}
    </div>
  );
}
