import { lazy, Suspense } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { BrandingProvider } from './context/BrandingContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { GymProvider } from './context/GymContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastContainer } from './components/ui/ToastContainer';
import { LoadingSkeleton } from './components/ui/LoadingSkeleton';
import { AppLayout } from './components/layout/AppLayout';

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const ChangePasswordPage = lazy(() =>
  import('./pages/ChangePasswordPage').then((m) => ({
    default: m.ChangePasswordPage,
  }))
);
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
);
const MembersPage = lazy(() =>
  import('./pages/MembersPage').then((m) => ({ default: m.MembersPage }))
);
const MemberProfilePage = lazy(() =>
  import('./pages/MemberProfilePage').then((m) => ({
    default: m.MemberProfilePage,
  }))
);
const MembershipPlansPage = lazy(() =>
  import('./pages/MembershipPlansPage').then((m) => ({
    default: m.MembershipPlansPage,
  }))
);
const AttendancePage = lazy(() =>
  import('./pages/AttendancePage').then((m) => ({ default: m.AttendancePage }))
);
const PaymentsPage = lazy(() =>
  import('./pages/PaymentsPage').then((m) => ({ default: m.PaymentsPage }))
);
const InvoicePage = lazy(() =>
  import('./pages/InvoicePage').then((m) => ({ default: m.InvoicePage }))
);
const RenewalCenterPage = lazy(() =>
  import('./pages/RenewalCenterPage').then((m) => ({
    default: m.RenewalCenterPage,
  }))
);
const EnquiriesPage = lazy(() =>
  import('./pages/EnquiriesPage').then((m) => ({ default: m.EnquiriesPage }))
);
const OffersPage = lazy(() =>
  import('./pages/OffersPage').then((m) => ({ default: m.OffersPage }))
);
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
);
const ExpensesPage = lazy(() =>
  import('./pages/ExpensesPage').then((m) => ({ default: m.ExpensesPage }))
);
const TrainersClassesPage = lazy(() =>
  import('./pages/TrainersClassesPage').then((m) => ({
    default: m.TrainersClassesPage,
  }))
);
const AuditLogPage = lazy(() =>
  import('./pages/AuditLogPage').then((m) => ({ default: m.AuditLogPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage }))
);
const AppearancePage = lazy(() =>
  import('./pages/AppearancePage').then((m) => ({ default: m.AppearancePage }))
);
const BrandingPage = lazy(() =>
  import('./pages/BrandingPage').then((m) => ({ default: m.BrandingPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

function AppRoutes() {
  const { appearance } = useTheme();
  return (
    <MotionConfig reducedMotion={appearance.reduceMotion ? 'always' : 'user'}>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <GymProvider>
              <HashRouter>
                <Suspense
                  fallback={
                    <div className="min-h-screen bg-[var(--bg)] p-6">
                      <LoadingSkeleton rows={5} />
                    </div>
                  }
                >
                  <Routes>
                    <Route path="/login" element={<LoginPage />} />
                    <Route
                      element={
                        <ProtectedRoute>
                          <AppLayout />
                        </ProtectedRoute>
                      }
                    >
                      <Route path="/" element={<DashboardPage />} />
                      <Route path="/members" element={<MembersPage />} />
                      <Route
                        path="/members/:id"
                        element={<MemberProfilePage />}
                      />
                      <Route path="/plans" element={<MembershipPlansPage />} />
                      <Route path="/attendance" element={<AttendancePage />} />
                      <Route path="/payments" element={<PaymentsPage />} />
                      <Route path="/invoices/:id" element={<InvoicePage />} />
                      <Route
                        path="/renewals"
                        element={<RenewalCenterPage />}
                      />
                      <Route path="/enquiries" element={<EnquiriesPage />} />
                      <Route path="/offers" element={<OffersPage />} />
                      <Route path="/reports" element={<ReportsPage />} />
                      <Route path="/expenses" element={<ExpensesPage />} />
                      <Route
                        path="/trainers-classes"
                        element={<TrainersClassesPage />}
                      />
                      <Route path="/audit-log" element={<AuditLogPage />} />
                      <Route path="/settings" element={<SettingsPage />} />
                      <Route
                        path="/settings/appearance"
                        element={<AppearancePage />}
                      />
                      <Route
                        path="/settings/branding"
                        element={<BrandingPage />}
                      />
                      <Route
                        path="/change-password"
                        element={<ChangePasswordPage />}
                      />
                      <Route path="*" element={<NotFoundPage />} />
                    </Route>
                  </Routes>
                </Suspense>
                <ToastContainer />
              </HashRouter>
            </GymProvider>
          </AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrandingProvider>
          <AppRoutes />
        </BrandingProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
