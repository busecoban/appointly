import { useState, useEffect, useRef, type FormEvent } from 'react';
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
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

// Deterministic service icon based on name keywords
function ServiceIcon({ name, className }: { name: string; className?: string }) {
  const n = name.toLowerCase();
  if (n.includes('consult') || n.includes('general') || n.includes('check'))
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
      </svg>
    );
  if (n.includes('therapy') || n.includes('massage') || n.includes('physio'))
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
      </svg>
    );
  if (n.includes('dental') || n.includes('teeth') || n.includes('oral'))
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
      </svg>
    );
  if (n.includes('hair') || n.includes('cut') || n.includes('salon') || n.includes('barber'))
    return (
      <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.848 8.25l1.536.887M7.848 8.25a3 3 0 11-5.196-3 3 3 0 015.196 3zm1.536.887a2.165 2.165 0 011.083 1.839c.005.351.054.695.14 1.024M9.384 9.137l2.077 4.092a6.047 6.047 0 003.286 1.843l.694.17A4.5 4.5 0 0121 19.5a4.5 4.5 0 01-4.5-4.5 4.5 4.5 0 014.5-4.5h.001m-7.617 4.092l-2.077-4.092" />
      </svg>
    );
  // Default: calendar/appointment icon
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    </svg>
  );
}

// Assign one of 6 accent colours to each service deterministically
const SERVICE_COLORS = [
  { bg: 'bg-indigo-100 dark:bg-indigo-900/40', icon: 'text-indigo-600 dark:text-indigo-400', badge: 'bg-indigo-600' },
  { bg: 'bg-violet-100 dark:bg-violet-900/40', icon: 'text-violet-600 dark:text-violet-400', badge: 'bg-violet-600' },
  { bg: 'bg-sky-100 dark:bg-sky-900/40',       icon: 'text-sky-600 dark:text-sky-400',       badge: 'bg-sky-600'    },
  { bg: 'bg-emerald-100 dark:bg-emerald-900/40', icon: 'text-emerald-600 dark:text-emerald-400', badge: 'bg-emerald-600' },
  { bg: 'bg-amber-100 dark:bg-amber-900/40',   icon: 'text-amber-600 dark:text-amber-400',   badge: 'bg-amber-600'  },
  { bg: 'bg-rose-100 dark:bg-rose-900/40',     icon: 'text-rose-600 dark:text-rose-400',     badge: 'bg-rose-600'   },
];

function colorFor(index: number) {
  return SERVICE_COLORS[index % SERVICE_COLORS.length];
}

// ─── Booking form ─────────────────────────────────────────────────────────────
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

// ─── Input helper ─────────────────────────────────────────────────────────────
function inputCls(hasError: boolean): string {
  return [
    'w-full px-4 py-2.5 rounded-xl border text-sm',
    'bg-white dark:bg-gray-900 text-gray-900 dark:text-white',
    'placeholder-gray-400 dark:placeholder-gray-500',
    'focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent',
    'transition-colors duration-150',
    hasError ? 'border-red-400 dark:border-red-500' : 'border-gray-200 dark:border-gray-700',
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
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {label}{required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-500 dark:text-red-400">{error}</p>}
    </div>
  );
}

// ─── Nav link helper ──────────────────────────────────────────────────────────
function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className="text-sm font-medium text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
    >
      {children}
    </a>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function BookingPage() {
  const { slug } = useParams<{ slug: string }>();
  const bookingSectionRef = useRef<HTMLElement>(null);

  const [tenant, setTenant] = useState<PublicTenant | null>(null);
  const [pageState, setPageState] = useState<'loading' | 'not-found' | 'ready' | 'confirmed'>('loading');

  const [form, setForm] = useState<BookingForm>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (!slug) { setPageState('not-found'); return; }
    publicService.getTenant(slug)
      .then((data) => { setTenant(data); setPageState('ready'); })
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

  const scrollToBooking = (serviceId?: string) => {
    if (serviceId) setForm((prev) => ({ ...prev, serviceId }));
    setTimeout(() => bookingSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  };

  const validate = (): boolean => {
    const errs: FormErrors = {};
    if (!form.clientName.trim()) errs.clientName = 'Name is required.';
    if (!form.clientEmail.trim()) errs.clientEmail = 'Email is required.';
    else if (!/\S+@\S+\.\S+/.test(form.clientEmail)) errs.clientEmail = 'Invalid email address.';
    if (!form.serviceId) errs.serviceId = 'Please select a service.';
    if (!form.date) errs.date = 'Date is required.';
    if (!form.startTime) errs.startTime = 'Start time is required.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate() || !slug || !selectedService) return;

    setSubmitting(true);
    setServerError(null);

    const startDt = new Date(`${form.date}T${form.startTime}`);
    const endDt = new Date(startDt.getTime() + selectedService.durationMinutes * 60_000);

    try {
      await publicService.createPublicAppointment(slug, {
        clientName: form.clientName.trim(),
        clientEmail: form.clientEmail.trim(),
        clientPhone: form.clientPhone.trim() || undefined,
        serviceId: form.serviceId || undefined,
        startTime: startDt.toISOString(),
        endTime: endDt.toISOString(),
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
      <div className="min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center animate-pulse">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading…</p>
        </div>
      </div>
    );
  }

  // ── Not found ────────────────────────────────────────────────────────────────
  if (pageState === 'not-found' || !tenant) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 16.318A4.486 4.486 0 0012.016 15a4.486 4.486 0 00-3.198 1.318M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Page not found</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            No booking page exists for <code className="bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-xs">/{slug}</code>.
          </p>
        </div>
      </div>
    );
  }

  // ── Confirmed ────────────────────────────────────────────────────────────────
  if (pageState === 'confirmed') {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-950 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 rounded-full bg-green-50 dark:bg-green-900/20 border-4 border-green-100 dark:border-green-800 flex items-center justify-center mx-auto mb-8">
            <svg className="w-12 h-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-3">Booking confirmed!</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-2 text-lg">
            Thank you for choosing <span className="font-semibold text-gray-900 dark:text-white">{tenant.name}</span>.
          </p>
          <p className="text-gray-400 dark:text-gray-500 text-sm mb-10 max-w-xs mx-auto">
            We've received your request and will send you a confirmation shortly.
          </p>
          <button
            onClick={() => { setForm(emptyForm); setErrors({}); setServerError(null); setPageState('ready'); }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition shadow-lg shadow-indigo-500/20"
          >
            Book another appointment
          </button>
        </div>
      </div>
    );
  }

  // ── Placeholder fallbacks ─────────────────────────────────────────────────────
  const tagline = tenant.tagline ?? 'Professional care, conveniently booked online.';
  const address = tenant.address ?? '123 Main Street, Suite 100, Your City';
  const phone = tenant.phone ?? '+1 (555) 000-0000';
  const email = tenant.contactEmail ?? `hello@${tenant.slug}.com`;
  const workingHours = tenant.workingHours ?? 'Mon–Fri: 9:00–18:00 | Sat: 10:00–14:00 | Sun: Closed';

  // ─── Full website layout ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">

      {/* ════════════════════════════════════════ NAVBAR ══════════════════════ */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-gray-950/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          {/* Brand */}
          <a href="#" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="font-black text-gray-900 dark:text-white text-lg tracking-tight">{tenant.name}</span>
          </a>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            <NavLink href="#about">About</NavLink>
            <NavLink href="#services">Services</NavLink>
            <NavLink href="#contact">Contact</NavLink>
          </nav>

          <button
            onClick={() => scrollToBooking()}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition shadow-sm"
          >
            Book Now
          </button>
        </div>
      </header>

      {/* ════════════════════════════════════════ HERO ════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 dark:from-gray-900 dark:via-indigo-950 dark:to-violet-950 text-white">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-white/5" />
          <div className="absolute -bottom-40 -left-20 w-[400px] h-[400px] rounded-full bg-white/5" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-white/[0.02]" />
        </div>

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28 lg:py-32">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">

            {/* Left — text */}
            <div className="flex-1 text-center lg:text-left">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-indigo-100 uppercase tracking-widest mb-5">
                Book online · No account needed
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight mb-5">
                {tenant.name}
              </h1>
              <p className="text-indigo-100 dark:text-gray-300 text-lg sm:text-xl leading-relaxed mb-8 max-w-lg mx-auto lg:mx-0">
                {tagline}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
                <button
                  onClick={() => scrollToBooking()}
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white text-indigo-700 font-semibold text-base hover:bg-indigo-50 transition shadow-xl shadow-indigo-900/30"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  Book an Appointment
                </button>
                <a
                  href="#services"
                  className="inline-flex items-center justify-center px-7 py-3.5 rounded-xl border border-white/25 text-white font-medium text-base hover:bg-white/10 transition"
                >
                  View Services
                </a>
              </div>
            </div>

            {/* Right — hero visual */}
            <div className="flex-shrink-0 w-full max-w-xs sm:max-w-sm lg:max-w-[340px]">
              <div className="relative">
                {/* Main card */}
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-6 shadow-2xl">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                      <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm">Next available</p>
                      <p className="text-indigo-200 text-xs">Book your slot today</p>
                    </div>
                  </div>
                  {/* Mini calendar placeholder */}
                  <div className="grid grid-cols-7 gap-1 mb-4">
                    {['M','T','W','T','F','S','S'].map((d, i) => (
                      <div key={i} className="text-center text-xs text-indigo-200 font-medium py-1">{d}</div>
                    ))}
                    {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => (
                      <div
                        key={day}
                        className={[
                          'text-center text-xs py-1.5 rounded-lg',
                          day === 15
                            ? 'bg-white text-indigo-700 font-bold'
                            : day === 16 || day === 18 || day === 22
                            ? 'bg-white/20 text-white font-medium'
                            : 'text-indigo-200',
                        ].join(' ')}
                      >
                        {day}
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-white/10 pt-4 space-y-2">
                    {[
                      { time: '9:00 AM', available: true },
                      { time: '11:00 AM', available: false },
                      { time: '2:00 PM', available: true },
                    ].map(({ time, available }) => (
                      <div key={time} className="flex items-center justify-between">
                        <span className="text-sm text-white">{time}</span>
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${available ? 'bg-green-500/30 text-green-300' : 'bg-white/10 text-indigo-300'}`}>
                          {available ? 'Available' : 'Booked'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Floating badge */}
                <div className="absolute -top-4 -right-4 bg-green-500 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
                  Online booking
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════ ABOUT ═══════════════════════ */}
      <section id="about" className="scroll-mt-16 py-20 sm:py-24 bg-white dark:bg-gray-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 items-center">

            {/* Left — text */}
            <div className="flex-1">
              <span className="inline-block text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3">
                About us
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-5 leading-tight">
                We care about your wellbeing
              </h2>
              <p className="text-gray-500 dark:text-gray-400 leading-relaxed mb-4">
                At <strong className="text-gray-700 dark:text-gray-300">{tenant.name}</strong>, our mission is to provide
                exceptional, personalised care in a welcoming environment. With a team of dedicated professionals,
                we make every visit comfortable and effective.
              </p>
              <p className="text-gray-500 dark:text-gray-400 leading-relaxed mb-8">
                We believe great care starts with listening. That's why we take the time to understand your needs
                and create a plan that works for your life — all bookable online in minutes.
              </p>
              <button
                onClick={() => scrollToBooking()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition shadow-sm"
              >
                Book a session
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </button>
            </div>

            {/* Right — trust stats */}
            <div className="w-full lg:w-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-4">
              {[
                { value: '10+', label: 'Years of experience', icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )},
                { value: '2,000+', label: 'Clients served', icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                  </svg>
                )},
                { value: '4.9 ★', label: 'Average rating', icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
                  </svg>
                )},
                { value: '100%', label: 'Qualified staff', icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
                  </svg>
                )},
                { value: 'Same-day', label: 'Booking available', icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                  </svg>
                )},
                { value: '5 min', label: 'Avg. booking time', icon: (
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                )},
              ].map(({ value, label, icon }) => (
                <div
                  key={label}
                  className="bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-5"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                    {icon}
                  </div>
                  <p className="text-2xl font-extrabold text-gray-900 dark:text-white leading-none mb-1">{value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════ SERVICES ════════════════════ */}
      <section id="services" className="scroll-mt-16 py-20 sm:py-24 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3">
              What we offer
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
              Our Services
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              Choose from our range of professional services. Each session is tailored to you.
            </p>
          </div>

          {tenant.services.length === 0 ? (
            <div className="text-center py-16 text-gray-400 dark:text-gray-500 text-sm">
              No services are currently available.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {tenant.services.map((svc, i) => {
                const color = colorFor(i);
                return (
                  <div
                    key={svc.id}
                    className="flex flex-col bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 overflow-hidden group"
                  >
                    {/* Card header */}
                    <div className="p-6 pb-4">
                      <div className={`w-12 h-12 rounded-xl ${color.bg} ${color.icon} flex items-center justify-center mb-4`}>
                        <ServiceIcon name={svc.name} className="w-6 h-6" />
                      </div>
                      <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {svc.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                        {svc.description ?? 'Professional, personalised service tailored to your needs.'}
                      </p>
                    </div>

                    {/* Card footer */}
                    <div className="mt-auto border-t border-gray-100 dark:border-gray-700 p-5 flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xl font-extrabold text-gray-900 dark:text-white">{formatPrice(svc.price)}</p>
                        <div className="flex items-center gap-1 mt-0.5">
                          <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="text-xs text-gray-400 dark:text-gray-500">{formatDuration(svc.durationMinutes)}</span>
                        </div>
                      </div>
                      <button
                        onClick={() => scrollToBooking(svc.id)}
                        className="flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition shadow-sm"
                      >
                        Book
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════════ BOOKING FORM ════════════════ */}
      <section
        id="booking"
        ref={bookingSectionRef}
        className="scroll-mt-16 py-20 sm:py-24 bg-white dark:bg-gray-950"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <span className="inline-block text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3">
              Get started
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
              Book Your Appointment
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              No account required — fill in your details and you're done.
            </p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center gap-3 mb-8">
            {[
              { n: 1, label: 'Pick a service' },
              { n: 2, label: 'Choose date & time' },
              { n: 3, label: 'Confirm' },
            ].map(({ n, label }, i, arr) => (
              <div key={n} className="flex items-center gap-3 flex-1">
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold
                    ${form.serviceId && n === 1 ? 'bg-indigo-600 text-white' :
                      form.date && form.startTime && n === 2 ? 'bg-indigo-600 text-white' :
                      'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'}`}>
                    {form.serviceId && n === 1
                      ? <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      : n}
                  </div>
                  <span className="hidden sm:block text-xs text-gray-500 dark:text-gray-400">{label}</span>
                </div>
                {i < arr.length - 1 && (
                  <div className="flex-1 h-px bg-gray-200 dark:bg-gray-800" />
                )}
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm divide-y divide-gray-200 dark:divide-gray-800"
          >
            {serverError && (
              <div className="px-6 py-4 bg-red-50 dark:bg-red-900/20 border-b border-red-100 dark:border-red-800 rounded-t-2xl flex items-center gap-3 text-red-700 dark:text-red-300 text-sm">
                <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {serverError}
              </div>
            )}

            {/* ── Step 1: Service ─────────────────────────────────────────── */}
            <div className="p-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center font-bold">1</span>
                Select a Service
              </h3>
              {errors.serviceId && (
                <p className="mb-3 text-xs text-red-500 dark:text-red-400">{errors.serviceId}</p>
              )}
              {tenant.services.length === 0 ? (
                <p className="text-sm text-gray-400 dark:text-gray-500 italic">
                  No services are currently available.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {tenant.services.map((svc, i) => {
                    const color = colorFor(i);
                    const selected = form.serviceId === svc.id;
                    return (
                      <button
                        key={svc.id}
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({ ...prev, serviceId: svc.id }));
                          setErrors((prev) => ({ ...prev, serviceId: undefined }));
                        }}
                        className={[
                          'text-left p-4 rounded-xl border-2 transition-all duration-150 flex items-start gap-3',
                          selected
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                            : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-indigo-300',
                        ].join(' ')}
                      >
                        <div className={`w-9 h-9 rounded-lg ${color.bg} ${color.icon} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                          <ServiceIcon name={svc.name} className="w-4.5 h-4.5 w-[18px] h-[18px]" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate ${selected ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-900 dark:text-white'}`}>
                            {svc.name}
                          </p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                            {formatDuration(svc.durationMinutes)} · {formatPrice(svc.price)}
                          </p>
                        </div>
                        {selected && (
                          <svg className="w-4 h-4 text-indigo-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ── Step 2: Date & Time ─────────────────────────────────────── */}
            <div className="p-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center font-bold">2</span>
                Choose Date &amp; Time
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              </div>
              {selectedService && form.date && form.startTime && (
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                  <svg className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Session ends at{' '}
                  <strong className="text-gray-700 dark:text-gray-300">
                    {(() => {
                      const s = new Date(`${form.date}T${form.startTime}`);
                      return new Date(s.getTime() + selectedService.durationMinutes * 60_000)
                        .toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                    })()}
                  </strong>
                  {' '}· {formatDuration(selectedService.durationMinutes)} session
                </p>
              )}
            </div>

            {/* ── Step 3: Contact details ─────────────────────────────────── */}
            <div className="p-6">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center font-bold">3</span>
                Your Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Full Name" error={errors.clientName} required>
                  <input
                    type="text"
                    placeholder="Jane Smith"
                    value={form.clientName}
                    onChange={set('clientName')}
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
                <FormField label="Notes (optional)" className="sm:col-span-2">
                  <textarea
                    rows={3}
                    placeholder="Anything you'd like us to know before your visit…"
                    value={form.notes}
                    onChange={set('notes')}
                    className="w-full px-4 py-2.5 rounded-xl border text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-colors resize-none"
                  />
                </FormField>
              </div>
            </div>

            {/* ── Submit ──────────────────────────────────────────────────── */}
            <div className="px-6 py-5 bg-gray-100 dark:bg-gray-800/50 rounded-b-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <p className="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                No account needed · Free cancellation
              </p>
              <button
                type="submit"
                disabled={submitting || tenant.services.length === 0}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold text-sm rounded-xl transition shadow-lg shadow-indigo-500/20"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Booking…
                  </>
                ) : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* ════════════════════════════════════════ CONTACT ═════════════════════ */}
      <section id="contact" className="scroll-mt-16 py-20 sm:py-24 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-14">
            <span className="inline-block text-xs font-semibold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest mb-3">
              Find us
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white mb-4">
              Contact &amp; Location
            </h2>
            <p className="text-gray-500 dark:text-gray-400">
              We're here to help. Reach out any time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Map placeholder */}
            <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800 min-h-[280px] flex flex-col">
              <div className="flex-1 relative bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-gray-800 dark:to-gray-700 flex items-center justify-center">
                {/* Street-grid illustration */}
                <svg className="absolute inset-0 w-full h-full opacity-20 dark:opacity-10" viewBox="0 0 400 300" fill="none">
                  {[0,60,120,180,240,300,360].map(x => <line key={x} x1={x} y1="0" x2={x} y2="300" stroke="#6366f1" strokeWidth="1" />)}
                  {[0,50,100,150,200,250,300].map(y => <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#6366f1" strokeWidth="1" />)}
                </svg>
                <div className="relative flex flex-col items-center gap-3 text-center px-6">
                  <div className="w-14 h-14 rounded-full bg-indigo-600 shadow-lg flex items-center justify-center">
                    <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 dark:text-white text-sm">{tenant.name}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-[200px]">{address}</p>
                  </div>
                </div>
              </div>
              <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 text-xs text-gray-400 dark:text-gray-500 text-center">
                Map placeholder — add Google Maps embed here
              </div>
            </div>

            {/* Contact info cards */}
            <div className="space-y-4">
              {[
                {
                  icon: (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                  ),
                  label: 'Address',
                  value: address,
                  href: `https://maps.google.com/?q=${encodeURIComponent(address)}`,
                },
                {
                  icon: (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                    </svg>
                  ),
                  label: 'Phone',
                  value: phone,
                  href: `tel:${phone.replace(/\s/g, '')}`,
                },
                {
                  icon: (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                    </svg>
                  ),
                  label: 'Email',
                  value: email,
                  href: `mailto:${email}`,
                },
                {
                  icon: (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ),
                  label: 'Working Hours',
                  value: workingHours,
                  href: undefined,
                },
              ].map(({ icon, label, value, href }) => (
                <div
                  key={label}
                  className="flex items-start gap-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-4 shadow-sm"
                >
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center flex-shrink-0">
                    {icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-0.5">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith('http') ? '_blank' : undefined}
                        rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="text-sm text-gray-800 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors break-words"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-line">{value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════ FOOTER ══════════════════════ */}
      <footer className="bg-gray-900 dark:bg-gray-950 text-gray-400 border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            {/* Brand column */}
            <div className="sm:col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center flex-shrink-0">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <span className="font-black text-white text-lg">{tenant.name}</span>
              </div>
              <p className="text-sm leading-relaxed mb-4">{tagline}</p>
              <button
                onClick={() => scrollToBooking()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition"
              >
                Book Now
              </button>
            </div>

            {/* Quick links */}
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wide mb-4">Quick Links</h3>
              <ul className="space-y-2.5 text-sm">
                {[
                  { href: '#about',    label: 'About Us'    },
                  { href: '#services', label: 'Services'    },
                  { href: '#booking',  label: 'Book Online' },
                  { href: '#contact',  label: 'Contact'     },
                ].map(({ href, label }) => (
                  <li key={href}>
                    <a href={href} className="hover:text-white transition-colors">{label}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Services list */}
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wide mb-4">Services</h3>
              <ul className="space-y-2.5 text-sm">
                {tenant.services.length > 0
                  ? tenant.services.slice(0, 5).map((svc) => (
                      <li key={svc.id}>
                        <button
                          onClick={() => scrollToBooking(svc.id)}
                          className="hover:text-white transition-colors text-left"
                        >
                          {svc.name}
                        </button>
                      </li>
                    ))
                  : <li className="italic">No services listed</li>
                }
              </ul>
            </div>

            {/* Contact column */}
            <div>
              <h3 className="text-sm font-semibold text-white uppercase tracking-wide mb-4">Contact</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <svg className="w-4 h-4 mt-0.5 flex-shrink-0 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                  </svg>
                  <span>{address}</span>
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                  </svg>
                  <a href={`tel:${phone}`} className="hover:text-white transition-colors">{phone}</a>
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                  </svg>
                  <a href={`mailto:${email}`} className="hover:text-white transition-colors truncate">{email}</a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
            <p>© {new Date().getFullYear()} <span className="text-white font-medium">{tenant.name}</span>. All rights reserved.</p>
            <p>
              Powered by{' '}
              <span className="text-indigo-400 font-semibold">Appointly</span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
