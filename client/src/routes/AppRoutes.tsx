import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PageLoader, RouteLoader } from '@/components/common/Loaders';
import PublicLayout from '@/layouts/PublicLayout';
import HomePage from '@/pages/public/HomePage';
import NotFoundPage from '@/pages/public/NotFoundPage';

// The admin panel is a separate bundle, loaded only when someone opens /admin.
const AdminApp = lazy(() => import('@/pages/admin/AdminApp'));
const DestinationsPage = lazy(() => import('@/pages/public/DestinationsPage'));
const DestinationDetailPage = lazy(() => import('@/pages/public/DestinationDetailPage'));
const PackagesPage = lazy(() => import('@/pages/public/PackagesPage'));
const PackageDetailPage = lazy(() => import('@/pages/public/PackageDetailPage'));
const ToursPage = lazy(() => import('@/pages/public/ToursPage'));
const VehiclesPage = lazy(() => import('@/pages/public/VehiclesPage'));

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route
            path="destinations"
            element={
              <Suspense fallback={<RouteLoader />}>
                <DestinationsPage />
              </Suspense>
            }
          />
          <Route
            path="destinations/:slug"
            element={
              <Suspense fallback={<RouteLoader />}>
                <DestinationDetailPage />
              </Suspense>
            }
          />
          <Route
            path="packages"
            element={
              <Suspense fallback={<RouteLoader />}>
                <PackagesPage />
              </Suspense>
            }
          />
          <Route
            path="tours"
            element={
              <Suspense fallback={<RouteLoader />}>
                <ToursPage />
              </Suspense>
            }
          />
          <Route
            path="vehicles"
            element={
              <Suspense fallback={<RouteLoader />}>
                <VehiclesPage />
              </Suspense>
            }
          />
          <Route
            path="packages/:slug"
            element={
              <Suspense fallback={<RouteLoader />}>
                <PackageDetailPage />
              </Suspense>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
