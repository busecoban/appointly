import { useState } from 'react';
import type { Appointment, AdminService } from '../../types';
import { useAppointments } from '../../hooks/useAppointments';
import { useServices } from '../../hooks/useServices';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { CreateAppointmentModal } from '../../components/CreateAppointmentModal';
import { CreateServiceModal } from '../../components/CreateServiceModal';
import { getTenantNameFromJwt } from '../../lib/jwt';

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso));
}

function formatPrice(price: number): string {
  return price === 0 ? 'Free' : `$${price % 1 === 0 ? price : price.toFixed(2)}`;
}

// Map AdminService to the shape CreateAppointmentModal expects
function toModalService(svc: AdminService) {
  return {
    id: svc.id,
    name: svc.name,
    duration: `${svc.durationMinutes} min`,
    price: formatPrice(svc.price),
  };
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function AdminDashboardPage() {
  const tenantName = getTenantNameFromJwt();
  const { appointments, loading: apptLoading, error: apptError, create, confirm, cancel } = useAppointments();
  const { services, loading: svcLoading, error: svcError, create: createService, remove: removeService } = useServices();

  const [apptModalOpen, setApptModalOpen] = useState(false);
  const [svcModalOpen, setSvcModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<AdminService | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const openApptModal = (svc?: AdminService) => {
    setSelectedService(svc ?? null);
    setApptModalOpen(true);
  };

  const closeApptModal = () => {
    setApptModalOpen(false);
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

  const handleDeleteService = async (id: string) => {
    setActionLoading(id + '-delete');
    try { await removeService(id); } finally { setActionLoading(null); }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('tenantName');
    window.location.href = '/admin/login';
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
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="text-indigo-600 dark:text-indigo-400 font-black tracking-tight text-lg">
              {tenantName}
            </span>
            <span className="hidden sm:inline-block ml-1 px-2 py-0.5 text-xs font-medium rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400">
              Admin
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-500 dark:text-gray-400">
            <a href="#services" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Services
            </a>
            <a href="#appointments" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
              Appointments
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Button size="sm" onClick={() => openApptModal()}>
              + New
            </Button>
            <Button variant="secondary" size="sm" onClick={handleLogout}>
              Sign out
            </Button>
          </div>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 dark:from-indigo-900 dark:via-indigo-900 dark:to-purple-950 text-white">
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
              onClick={() => openApptModal()}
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

          <div className="mt-16 flex flex-wrap justify-center gap-8 text-indigo-200 text-sm">
            {['Instant Confirmation', 'Easy Rescheduling', 'Expert Practitioners'].map((label) => (
              <div key={label} className="flex items-center gap-2">
                <svg className="w-5 h-5 text-indigo-300" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-24">

        {/* ── Services ───────────────────────────────────────────────────────── */}
        <section id="services" className="scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="text-center sm:text-left">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
                Our Services
              </h2>
              <p className="text-gray-500 dark:text-gray-400 text-lg max-w-xl">
                Professional care tailored to your needs. Choose a service and book in seconds.
              </p>
            </div>
            <Button onClick={() => setSvcModalOpen(true)} className="flex-shrink-0">
              + Add Service
            </Button>
          </div>

          {svcError && (
            <div className="p-4 mb-6 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm flex items-center gap-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {svcError}
            </div>
          )}

          {svcLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-52 rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
              ))}
            </div>
          ) : services.length === 0 ? (
            <Card className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center mx-auto mb-5 text-3xl">
                🛠️
              </div>
              <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                No services yet
              </h3>
              <p className="text-gray-400 dark:text-gray-500 mb-8 text-sm max-w-xs mx-auto">
                Add your first service so clients can book appointments.
              </p>
              <Button onClick={() => setSvcModalOpen(true)}>Add Service</Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {services.map((svc) => (
                <ServiceCard
                  key={svc.id}
                  service={svc}
                  deleteLoading={actionLoading === svc.id + '-delete'}
                  onBook={() => openApptModal(svc)}
                  onDelete={() => handleDeleteService(svc.id)}
                />
              ))}
            </div>
          )}
        </section>

        {/* ── Appointments ───────────────────────────────────────────────────── */}
        <section id="appointments" className="scroll-mt-20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-1">
                Appointments
              </h2>
              <p className="text-gray-500 dark:text-gray-400">
                Manage all incoming bookings
              </p>
            </div>
            <Button onClick={() => openApptModal()}>+ New Appointment</Button>
          </div>

          {apptError && (
            <div className="p-4 mb-6 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm flex items-center gap-3">
              <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {apptError}
            </div>
          )}

          {apptLoading ? (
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
                New bookings from your public page will appear here.
              </p>
              <Button onClick={() => openApptModal()}>Add Appointment</Button>
            </Card>
          ) : (
            <div className="space-y-6">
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
              Powered by <span className="text-indigo-500 font-semibold">Appointly</span>
            </p>
          </div>
        </div>
      </footer>

      <CreateAppointmentModal
        isOpen={apptModalOpen}
        onClose={closeApptModal}
        onCreate={create}
        selectedService={selectedService ? toModalService(selectedService) : null}
      />

      <CreateServiceModal
        isOpen={svcModalOpen}
        onClose={() => setSvcModalOpen(false)}
        onCreate={createService}
      />
    </div>
  );
}

// ─── ServiceCard ──────────────────────────────────────────────────────────────
interface ServiceCardProps {
  service: AdminService;
  deleteLoading: boolean;
  onBook: () => void;
  onDelete: () => void;
}

function ServiceCard({ service, deleteLoading, onBook, onDelete }: ServiceCardProps) {
  return (
    <Card className="flex flex-col hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-900/40 flex items-center justify-center flex-shrink-0">
          <svg className="w-6 h-6 text-indigo-500 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <button
          onClick={onDelete}
          disabled={deleteLoading}
          className="text-gray-300 dark:text-gray-600 hover:text-red-500 dark:hover:text-red-400 transition-colors disabled:opacity-40 p-1 -mr-1 -mt-1"
          aria-label="Delete service"
        >
          {deleteLoading ? (
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          )}
        </button>
      </div>

      <h3 className="font-semibold text-gray-900 dark:text-white mb-1 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
        {service.name}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex-1 leading-relaxed line-clamp-2">
        {service.description ?? 'No description provided.'}
      </p>

      <div className="border-t border-gray-100 dark:border-gray-700 pt-4 mt-auto flex items-center justify-between">
        <div>
          <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
            {formatPrice(service.price)}
          </p>
          <p className="text-xs text-gray-400 dark:text-gray-500">{service.durationMinutes} min</p>
        </div>
        <Button size="sm" onClick={onBook}>
          Book
        </Button>
      </div>
    </Card>
  );
}

// ─── AppointmentRow ───────────────────────────────────────────────────────────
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

      {appt.notes && (
        <p className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400 italic pl-14">
          "{appt.notes}"
        </p>
      )}
    </Card>
  );
}
