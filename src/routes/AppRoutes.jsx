import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/common/ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import { Loading } from "../components/ui";
import { ROLE } from "../constants/enums";

const Home = lazy(() => import("../pages/home/Home"));
const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const Dashboard = lazy(() => import("../pages/dashboard/Dashboard"));
const Plans = lazy(() => import("../pages/billing/Plans"));
const Subscriptions = lazy(() => import("../pages/billing/Subscriptions"));
const InvoiceList = lazy(() => import("../pages/billing/Invoices").then((m) => ({ default: m.InvoiceList })));
const InvoiceDetail = lazy(() => import("../pages/billing/Invoices").then((m) => ({ default: m.InvoiceDetail })));
const Payments = lazy(() => import("../pages/billing/Payments"));
const TicketList = lazy(() => import("../pages/support/Tickets").then((m) => ({ default: m.TicketList })));
const NewTicket = lazy(() => import("../pages/support/Tickets").then((m) => ({ default: m.NewTicket })));
const TicketDetail = lazy(() => import("../pages/support/TicketDetail"));
const Notifications = lazy(() => import("../pages/support/Notifications"));
const CustomerList = lazy(() => import("../pages/admin/Customers").then((m) => ({ default: m.CustomerList })));
const CustomerDetail = lazy(() => import("../pages/admin/Customers").then((m) => ({ default: m.CustomerDetail })));
const UsersPage = lazy(() => import("../pages/admin/Agents"));
const SlaPolicies = lazy(() => import("../pages/admin/SlaPolicies"));
const AuditLogs = lazy(() => import("../pages/admin/AuditLogs"));
const AdminTools = lazy(() => import("../pages/admin/AdminTools"));
const Reports = lazy(() => import("../pages/analytics/Reports"));
const Organizations = lazy(() => import("../pages/platform/Organizations"));
const SettingsPage = lazy(() => import("../pages/account/Profile"));
const NotFound = lazy(() => import("../pages/errors/NotFound"));

const { SUPER_ADMIN, ORG_ADMIN, AGENT, CUSTOMER } = ROLE;

export default function AppRoutes() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loading /></div>}>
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
    </Suspense>
  );
}
