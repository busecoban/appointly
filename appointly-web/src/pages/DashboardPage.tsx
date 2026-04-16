import { useState } from 'react';
import { useAppointments } from '../hooks/useAppointments';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { CreateAppointmentModal } from '../components/CreateAppointmentModal';
import { getTenantNameFromJwt } from '../lib/jwt';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Service {
  id: number;
  name: string;
  duration: string;
  price: string;
  icon: string;
  description: string;
}

// ─── Mock services (no backend endpoint yet) ─────────────────────────────────
const SERVICES: Service[] = [
  {
    id: 1,
    name: 'General Consultation',
    duration: '30 min',
    price: '$60',
    icon: '🩺',
    description: 'Comprehensive health assessment with our experienced practitioners.',
  },
  {
    id: 2,
    name: 'Follow-up Visit',
    duration: '20 min',
    price: '$40',
    icon: '📋',
    description: 'Quick check-in to review progress and adjust your care plan.',
  },
  {
    id: 3,
    name: 'Specialist Referral',
    duration: '45 min',
    price: '$90',
    icon: '🔬',
    description: 'In-depth evaluation and referral to the right specialist.',
  },
  {
    id: 4,
    name: 'Annual Check-up',
    duration: '60 min',
    price: '$120',
    icon: '❤️',
    description: 'Full yearly wellness exam to keep you at your best.',
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const tenantName = getTenantNameFromJwt();
  const { appointments, loading, error, create, confirm, cancel } = useAppointments();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const openModal = (service?: Service) => {
    setSelectedService(service ?? null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedService(null);
  };

  const handleConfirm = async (id: string) => {
    setActionLoading(id + '-confirm');
    try { await confirm(id); } finally { setActionLoading(null); }
  };

  const handleCancel = async (id: string) => {
    setActionLoading(id + '-cancel');
    try { await cancel(id); } finally { setActionLoading(null); }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('tenantName');
    window.location.href = '/login';
  };

  const upcoming = appointments.filter(
    (a) => a.status !== 'Cancelled' && a.status !== 'Completed' && a.status !== 'NoShow'
  );
  const past = appointments.filter(
    (a) => a.status === 'Cancelled' || a.status === 'Completed' || a.status === 'NoShow'
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">

      {/* ── Navbar ───────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-indigo-600 dark:text-indigo-400 font-black tracking-tight text-lg">
              {tenantName}
            </span>
          </div>

          {/* Nav links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-500 dark:text-gray-400">
            <a href="#services" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Services
            </a>
            <a href="#appointments" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              My Appointments
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Button size="sm" onClick={() => openModal()}>
              Book Now
            </Button>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 dark:from-indigo-900 dark:via-indigo-900 dark:to-purple-950 text-white">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-32 -left-16 w-72 h-72 rounded-full bg-white/5 pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-24 sm:py-32 text-center">
          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-white/20 text-indigo-100 uppercase tracking-widest mb-6">
            Welcome to
          </span>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight tracking-tight">
            {tenantName}
          </h1>
          <p className="text-indigo-100 text-lg sm:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Book your appointment in seconds. Professional care, conveniently
            scheduled around your life.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => openModal()}
              className="bg-white !text-indigo-700 hover:!bg-indigo-50 shadow-xl shadow-indigo-900/30 font-semibold"
            >
              Book an Appointment
            </Button>
            <a
              href="#services"
              className="inline-flex items-center justify-center px-6 py-3 text-base font-medium rounded-lg border border-white/30 text-white hover:bg-white/10 transition-colors duration-150"
            >
              View Services
            </a>
          </div>

          {/* Trust badges */}
          <div className="mt-16 flex flex-wrap justify-center gap-8 text-indigo-200 text-sm">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Instant Confirmation</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Easy Rescheduling</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-indigo-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Expert Practitioners</span>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-24">

        {/* ── Services ───────────────────────────────────────────────────────── */}
        <section id="services" className="scroll-mt-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
              Our Services
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-lg max-w-xl mx-auto">
              Professional care tailored to your needs. Choose a service and book in seconds.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {SERVICES.map((svc) => (
              <Card
                key={svc.id}
                className="flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group"
              >
                <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center text-2xl mb-4">
                  {svc.icon}
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {svc.name}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex-1 leading-relaxed">
                  {svc.description}
                </p>
                <div className="border-t border-gray-100 dark:border-gray-700 pt-4 mt-auto flex items-center justify-between">
                  <div>
                    <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{svc.price}</p>
                    <p className="text-xs text-gray-400 dark:text-gray-500">{svc.duration}</p>
                  </div>
                  <Button size="sm" onClick={() => openModal(svc)}>
                    Book
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>

        {/* ── Appointments ───────────────────────────────────────────────────── */}
        <section id="appointments" className="scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-1">
                My Appointments
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                View and manage your upcoming visits
              </p>
            </div>
            <Button onClick={() => openModal()}>+ New Appointment</Button>
          </div>

          {error && (
            <div className="p-4 mb-6 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm flex items-center gap-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-24 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
              ))}
            </div>
          ) : appointments.length === 0 ? (
            <Card className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center mx-auto mb-5 text-3xl">
                📅
              </div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                No appointments yet
              </h3>
              <p className="text-gray-400 dark:text-gray-500 mb-8 text-sm max-w-xs mx-auto">
                Book your first appointment and we'll take care of the rest.
              </p>
              <Button onClick={() => openModal()}>Book Your First Appointment</Button>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Upcoming */}
              {upcoming.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                    Upcoming
                  </h3>
                  <div className="space-y-3">
                    {upcoming.map((appt) => (
                      <AppointmentRow
                        key={appt.id}
                        appt={appt}
                        actionLoading={actionLoading}
                        onConfirm={handleConfirm}
                        onCancel={handleCancel}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Past */}
              {past.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-3">
                    Past
                  </h3>
                  <div className="space-y-3 opacity-75">
                    {past.map((appt) => (
                      <AppointmentRow
                        key={appt.id}
                        appt={appt}
                        actionLoading={actionLoading}
                        onConfirm={handleConfirm}
                        onCancel={handleCancel}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* ── Footer ───────────────────────────────────────────────────────────── */}
      <footer className="border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 mt-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="font-bold text-gray-900 dark:text-white text-sm">{tenantName}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  © {new Date().getFullYear()} All rights reserved.
                </p>
              </div>
            </div>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Powered by{' '}
              <span className="text-indigo-500 font-semibold">Appointly</span>
            </p>
          </div>
        </div>
      </footer>

      {/* ── Booking Modal ─────────────────────────────────────────────────────── */}
      <CreateAppointmentModal
        isOpen={modalOpen}
        onClose={closeModal}
        onCreate={create}
        selectedService={selectedService}
      />
    </div>
  );
}

// ─── AppointmentRow sub-component ─────────────────────────────────────────────
import type { Appointment } from '../types';

interface RowProps {
  appt: Appointment;
  actionLoading: string | null;
  onConfirm: (id: string) => void;
  onCancel: (id: string) => void;
}

function AppointmentRow({ appt, actionLoading, onConfirm, onCancel }: RowProps) {
  const initials = appt.clientName
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <Card className="!p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: avatar + info */}
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm select-none">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-gray-900 dark:text-white leading-tight">
              {appt.clientName}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{appt.clientEmail}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 flex items-center gap-1">
              <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {formatDateTime(appt.startTime)} – {formatDateTime(appt.endTime)}
            </p>
          </div>
        </div>

        {/* Right: badge + actions */}
        <div className="flex items-center gap-2 flex-shrink-0 pl-14 sm:pl-0">
          <Badge status={appt.status} />
          {appt.status === 'Pending' && (
            <Button
              size="sm"
              variant="primary"
              loading={actionLoading === appt.id + '-confirm'}
              onClick={() => onConfirm(appt.id)}
            >
              Confirm
            </Button>
          )}
          {(appt.status === 'Pending' || appt.status === 'Confirmed') && (
            <Button
              size="sm"
              variant="danger"
              loading={actionLoading === appt.id + '-cancel'}
              onClick={() => onCancel(appt.id)}
            >
              Cancel
            </Button>
          )}
        </div>
      </div>

      {/* Notes */}
      {appt.notes && (
        <p className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400 italic pl-14">
          "{appt.notes}"
        </p>
      )}
    </Card>
  );
}
