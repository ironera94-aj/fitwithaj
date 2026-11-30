import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { GymProvider } from './context/GymContext';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ToastContainer } from './components/ui/ToastContainer';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { MembersPage } from './pages/MembersPage';
import { MemberProfilePage } from './pages/MemberProfilePage';
import { MembershipPlansPage } from './pages/MembershipPlansPage';
import { AttendancePage } from './pages/AttendancePage';
import { PaymentsPage } from './pages/PaymentsPage';
import { InvoicePage } from './pages/InvoicePage';
import { RenewalCenterPage } from './pages/RenewalCenterPage';
import { EnquiriesPage } from './pages/EnquiriesPage';
import { OffersPage } from './pages/OffersPage';
import { ExpensesPage } from './pages/ExpensesPage';
import { TrainersClassesPage } from './pages/TrainersClassesPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <GymProvider>
              <HashRouter>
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
                    <Route path="/members/:id" element={<MemberProfilePage />} />
                    <Route path="/plans" element={<MembershipPlansPage />} />
                    <Route path="/attendance" element={<AttendancePage />} />
                    <Route path="/payments" element={<PaymentsPage />} />
                    <Route path="/invoices/:id" element={<InvoicePage />} />
                    <Route path="/renewals" element={<RenewalCenterPage />} />
                    <Route path="/enquiries" element={<EnquiriesPage />} />
                    <Route path="/offers" element={<OffersPage />} />
                    <Route path="/expenses" element={<ExpensesPage />} />
                    <Route
                      path="/trainers-classes"
                      element={<TrainersClassesPage />}
                    />
                    <Route path="/settings" element={<SettingsPage />} />
                  </Route>
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
                <ToastContainer />
              </HashRouter>
            </GymProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

export default App;
