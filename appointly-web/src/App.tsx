import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Admin flow
import AdminLoginPage from './pages/admin/LoginPage';
import AdminRegisterPage from './pages/admin/RegisterPage';
import AdminDashboardPage from './pages/admin/DashboardPage';

// Public flow
import BookingPage from './pages/public/BookingPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Admin flow ────────────────────────────────────────────────── */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/register" element={<AdminRegisterPage />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* ── Public booking flow ───────────────────────────────────────── */}
        <Route path="/:slug" element={<BookingPage />} />

        {/* ── Fallback ─────────────────────────────────────────────────── */}
        <Route path="*" element={<Navigate to="/admin/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
