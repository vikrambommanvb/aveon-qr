import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { RequireAdminAuth } from './components/auth/RequireAdminAuth';
import { RegistrationPage } from './pages/RegistrationPage';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminQrPage } from './pages/admin/AdminQrPage';
import { AdminVisitorsPage } from './pages/admin/AdminVisitorsPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RegistrationPage />} />
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route
          path="/admin"
          element={
            <RequireAdminAuth>
              {(user) => <AdminDashboardPage user={user} />}
            </RequireAdminAuth>
          }
        />
        <Route
          path="/admin/visitors"
          element={
            <RequireAdminAuth>
              {(user) => <AdminVisitorsPage user={user} />}
            </RequireAdminAuth>
          }
        />
        <Route
          path="/admin/qr"
          element={
            <RequireAdminAuth>
              {(user) => <AdminQrPage user={user} />}
            </RequireAdminAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
