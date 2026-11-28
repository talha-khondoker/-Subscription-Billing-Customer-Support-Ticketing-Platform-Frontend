import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import { ROLE } from "../constants/enums";
import Home from "../pages/home/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Dashboard from "../pages/dashboard/Dashboard";
import Plans from "../pages/billing/Plans";
import Subscriptions from "../pages/billing/Subscriptions";
import { InvoiceList, InvoiceDetail } from "../pages/billing/Invoices";
import Payments from "../pages/billing/Payments";
import { TicketList, NewTicket } from "../pages/support/Tickets";
import TicketDetail from "../pages/support/TicketDetail";
import Notifications from "../pages/support/Notifications";
import { CustomerList, CustomerDetail } from "../pages/admin/Customers";
import UsersPage from "../pages/admin/Agents";
import SlaPolicies from "../pages/admin/SlaPolicies";
import AuditLogs from "../pages/admin/AuditLogs";
import AdminTools from "../pages/admin/AdminTools";
import Reports from "../pages/analytics/Reports";
import Organizations from "../pages/platform/Organizations";
import SettingsPage from "../pages/account/Profile";
import NotFound from "../pages/errors/NotFound";

const { SUPER_ADMIN, ORG_ADMIN, AGENT, CUSTOMER } = ROLE;

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/profile" element={<SettingsPage />} />

          <Route element={<ProtectedRoute roles={[SUPER_ADMIN]} />}>
            <Route path="/organizations" element={<Organizations />} />
          </Route>

          <Route element={<ProtectedRoute roles={[SUPER_ADMIN, ORG_ADMIN]} />}>
            <Route path="/reports" element={<Reports />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ORG_ADMIN, AGENT, CUSTOMER]} />}>
            <Route path="/plans" element={<Plans />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/invoices" element={<InvoiceList />} />
            <Route path="/invoices/:id" element={<InvoiceDetail />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/tickets" element={<TicketList />} />
            <Route path="/tickets/:id" element={<TicketDetail />} />
            <Route path="/notifications" element={<Notifications />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ORG_ADMIN, AGENT]} />}>
            <Route path="/customers" element={<CustomerList />} />
            <Route path="/customers/:id" element={<CustomerDetail />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ORG_ADMIN]} />}>
            <Route path="/users" element={<UsersPage />} />
            <Route path="/agents" element={<UsersPage />} />
            <Route path="/sla-policies" element={<SlaPolicies />} />
            <Route path="/demo-tools" element={<AdminTools />} />
          </Route>

          <Route element={<ProtectedRoute roles={[CUSTOMER]} />}>
            <Route path="/tickets/new" element={<NewTicket />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
