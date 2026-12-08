import { ThemeProvider } from '@mui/material';
import { Route, Routes } from 'react-router-dom';
import { adminTheme } from '@/theme/theme';
import { AuthProvider } from '@/context/AuthContext';
import AdminLayout from '@/layouts/AdminLayout';
import ProtectedRoute from '@/routes/ProtectedRoute';
import NotFoundPage from '@/pages/public/NotFoundPage';
import ContactPage from './ContactPage';
import ContentPage from './ContentPage';
import CurrencyPage from './CurrencyPage';
import DashboardPage from './DashboardPage';
import DestinationsPage from './DestinationsPage';
import EnquiriesPage from './EnquiriesPage';
import LoginPage from './LoginPage';
import PackageFormPage from './PackageFormPage';
import PackagesPage from './PackagesPage';
import ProfilePage from './ProfilePage';
import SiteSettingsPage from './SiteSettingsPage';
import ToursPage from './ToursPage';
import VehiclesPage from './VehiclesPage';

/** Everything under /admin. Loaded as a separate bundle. */
export default function AdminApp() {
  return (
    <ThemeProvider theme={adminTheme}>
    <AuthProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="enquiries" element={<EnquiriesPage />} />
            <Route path="packages" element={<PackagesPage />} />
            <Route path="packages/new" element={<PackageFormPage />} />
            <Route path="packages/:id" element={<PackageFormPage />} />
            <Route path="tours" element={<ToursPage />} />
            <Route path="vehicles" element={<VehiclesPage />} />
            <Route path="destinations" element={<DestinationsPage />} />
            <Route path="content" element={<ContentPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="currency" element={<CurrencyPage />} />
            <Route path="settings" element={<SiteSettingsPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
    </ThemeProvider>
  );
}
