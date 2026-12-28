import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import PublicLayout from '../layouts/PublicLayout';
import HubLayout from '../layouts/HubLayout';
import MainLayout from '../layouts/MainLayout';
import LoginPage from '../pages/LoginPage';
import HomeHubPage from '../pages/HomeHubPage';
import PublicWarrantyPage from '../pages/PublicWarrantyPage';
import CustomersPage from '../pages/CustomersPage';
import CustomerDetailPage from '../pages/CustomerDetailPage';
import MaterialsPage from '../pages/MaterialsPage';
import AppointmentsPage from '../pages/AppointmentsPage';
import RepairOrdersPage from '../pages/RepairOrdersPage';
import InvoicesPage from '../pages/InvoicesPage';
import FinanceReportPage from '../pages/FinanceReportPage';
import RemindersPage from '../pages/RemindersPage';
import ErrorCodesPage from '../pages/ErrorCodesPage';
import SettingsPage from '../pages/SettingsPage';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route element={<PublicLayout />}>
          <Route path="/warranty/:uuid" element={<PublicWarrantyPage />} />
        </Route>

        {/* Protected Internal Routes (OWNER) */}
        <Route element={<ProtectedRoute />}>
          <Route element={<HubLayout />}>
            <Route path="/" element={<HomeHubPage />} />
          </Route>

          <Route element={<MainLayout />}>
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/customers/:id" element={<CustomerDetailPage />} />
            <Route path="/materials" element={<MaterialsPage />} />
            <Route path="/appointments" element={<AppointmentsPage />} />
            <Route path="/repair-orders/new" element={<RepairOrdersPage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="/reports" element={<FinanceReportPage />} />
            <Route path="/reminders" element={<RemindersPage />} />
            <Route path="/error-codes" element={<ErrorCodesPage />} />
            <Route path="/settings" element={<SettingsPage />} />

            {/* Aliases for backwards compatibility */}
            <Route path="/inventory" element={<Navigate to="/materials" replace />} />
            <Route path="/finance" element={<Navigate to="/reports" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
