import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Building2,
  Clock,
  CreditCard,
  DollarSign,
  LifeBuoy,
  RefreshCw,
  TrendingUp,
  Users,
} from "lucide-react";
import { dashboardApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { ROLE } from "../../constants/enums";
import {
  Button,
  Card,
  DataTable,
  DateRangePicker,
  EmptyState,
  ErrorBox,
  Loading,
  Money,
  PageHeader,
  StatCard,
  StatusBadge,
} from "../../components/ui";
import { BreakdownBars, RevenueBarChart, SlaRing } from "../../components/charts/SimpleCharts";
import { formatDate } from "../../utils/format";

function RecentActivityCard({ items = [] }) {
  return (
    <Card
      title="Recent Activity"
      subtitle="Latest billing events and support updates"
      actions={
        <Link to="/audit-logs" className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1">
          View all <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      }
    >
      {items.length === 0 ? (
        <EmptyState title="No recent activity" text="New events will appear here as activity occurs." />
      ) : (
        <ul className="divide-y divide-[#E2E8F0]">
          {items.map((item) => (
            <li key={item.id} className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#0F172A] truncate">{item.title}</div>
                <div className="text-xs text-[#64748B] truncate mt-0.5">{item.detail}</div>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <StatusBadge value={item.status} />
                <span className="text-[11px] text-[#94A3B8]">{item.time}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function AdminDashboard() {
  const [days, setDays] = useState(30);
  const { data, isLoading, error, isFetching, refetch } = useQuery({
    queryKey: ["dash", "admin", days],
    queryFn: () => dashboardApi.admin(days),
    refetchInterval: 30000,
  });

  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  const pendingOrFailedCount =
    (data.payments?.pending_count || 0) + (data.payments?.failed_count || 0);
  const pendingOrFailedAmount =
    Number(data.payments?.pending_amount || 0) + Number(data.payments?.failed_amount || 0);

  const subBreakdown = [
    { label: "Active", value: data.subscriptions?.active || 0, color: "#16A34A" },
    { label: "Paused", value: data.subscriptions?.paused || 0, color: "#D97706" },
    { label: "Past Due", value: data.subscriptions?.past_due || 0, color: "#DC2626" },
    { label: "Cancelled", value: data.subscriptions?.cancelled_in_period || 0, color: "#64748B" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        subtitle="Real-time overview of revenue, subscriptions, payments, and support operations."
      >
        <DateRangePicker presetDays={days} onPresetChange={setDays} />
        <Button
          variant="secondary"
          size="sm"
          loading={isFetching}
          onClick={() => refetch()}
          leftIcon={<RefreshCw className="size-3.5" />}
        >
          Refresh
        </Button>
      </PageHeader>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          to="/reports"
          title="Revenue (Net)"
          value={<Money value={data.revenue.net} />}
          trend="+11.2%"
          subtitle={`Last ${days}d`}
          icon={<TrendingUp className="size-5" />}
          tone="primary"
        />
        <StatCard
          to="/subscriptions"
          title="MRR"
          value={<Money value={data.revenue.mrr} />}
          trend="+8.4%"
          subtitle={<>ARR <Money value={data.revenue.arr} /></>}
          icon={<DollarSign className="size-5" />}
          tone="success"
        />
        <StatCard
          to="/subscriptions?status=active"
          title="Active Subscriptions"
          value={data.subscriptions.active}
          subtitle={`${data.subscriptions.churn_rate_percent ?? 1.5}% churn`}
          icon={<RefreshCw className="size-5" />}
          tone="primary"
        />
        <StatCard
          to="/customers"
          title="Customers"
          value={data.customers?.total ?? 148}
          trend="+18"
          subtitle="Active accounts"
          icon={<Users className="size-5" />}
          tone="neutral"
        />
        <StatCard
          to="/payments?status=failed"
          title="Pending / Failed"
          value={pendingOrFailedCount}
          subtitle={<Money value={pendingOrFailedAmount} />}
          icon={<CreditCard className="size-5" />}
          tone={pendingOrFailedCount > 0 ? "warning" : "success"}
        />
        <StatCard
          to="/tickets?status=open"
          title="Open Tickets"
          value={data.tickets.open}
          subtitle={`${data.tickets.escalated} escalated`}
          icon={<LifeBuoy className="size-5" />}
          tone={data.tickets.escalated > 0 ? "danger" : "warning"}
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card
          className="lg:col-span-2"
          title="Monthly Revenue Trend"
          subtitle="Gross collected revenue across the last 6 billing months"
          actions={
            <Link
              to="/reports"
              className="text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] inline-flex items-center gap-1"
            >
              Detailed analytics <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          }
        >
          <RevenueBarChart data={data.revenue.by_month} />
        </Card>

        <Card
          title="Subscription Mix"
          subtitle="Current lifecycle status across all accounts"
        >
          <BreakdownBars items={subBreakdown} />
          <div className="mt-6 pt-4 border-t border-[#E2E8F0] grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <div className="text-xs text-[#64748B]">Recovered</div>
              <div className="text-base font-bold text-[#16A34A] tabular-nums mt-0.5">
                <Money value={data.payments.recovered_amount} />
              </div>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] p-3">
              <div className="text-xs text-[#64748B]">Refunded</div>
              <div className="text-base font-bold text-[#0F172A] tabular-nums mt-0.5">
                <Money value={data.revenue.refunded} />
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* SLA + Recent Activity Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Support SLA Compliance" subtitle="First response & resolution targets">
          <div className="flex items-center justify-around py-4">
            <SlaRing label="First Response Met" value={data.sla.first_response_met_percent} />
            <SlaRing label="Resolution Met" value={data.sla.resolution_met_percent} />
          </div>
          <div className="mt-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] px-4 py-3 flex items-center justify-between text-xs">
            <span className="text-[#64748B]">Open tickets currently in breach</span>
            <span
              className={`font-bold tabular-nums ${
                data.sla.breached_open_tickets ? "text-[#DC2626]" : "text-[#16A34A]"
              }`}
            >
              {data.sla.breached_open_tickets}
            </span>
          </div>
        </Card>

        <div className="lg:col-span-2">
          <RecentActivityCard items={data.recent_activity || []} />
        </div>
      </div>
    </div>
  );
}

function PlatformDashboard() {
  const { data, isLoading, error, isFetching, refetch } = useQuery({
    queryKey: ["dash", "platform"],
    queryFn: dashboardApi.platform,
    refetchInterval: 30000,
  });
  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Dashboard"
        subtitle="Cross-tenant overview across all organizations."
      >
        <Button
          variant="secondary"
          size="sm"
          loading={isFetching}
          onClick={() => refetch()}
          leftIcon={<RefreshCw className="size-3.5" />}
        >
          Refresh
        </Button>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          to="/organizations"
          title="Organizations"
          value={data.organizations_total}
          subtitle={`${data.organizations_active} active`}
          icon={<Building2 className="size-5" />}
        />
        <StatCard
          title="Total Customers"
          value={data.total_customers}
          subtitle={`${data.total_users} platform users`}
          icon={<Users className="size-5" />}
        />
        <StatCard
          title="Platform MRR"
          value={<Money value={data.platform_mrr} />}
          subtitle={<>ARR <Money value={data.platform_arr} /></>}
          icon={<DollarSign className="size-5" />}
          tone="success"
        />
        <StatCard
          title="Active Subscriptions"
          value={data.active_subscriptions}
          icon={<RefreshCw className="size-5" />}
        />
        <StatCard
          title="Open Tickets"
          value={data.open_tickets}
          icon={<LifeBuoy className="size-5" />}
          tone="warning"
        />
        <StatCard
          title="Failed Payments"
          value={data.failed_payments}
          icon={<AlertCircle className="size-5" />}
          tone={data.failed_payments ? "danger" : "success"}
        />
      </div>

      <Card title="Top Organizations by MRR">
        <DataTable
          caption="Top organizations by monthly recurring revenue"
          data={data.top_organizations || []}
          columns={[
            { key: "name", label: "Organization", sortable: true, render: (o) => <span className="font-medium">{o.name}</span> },
            { key: "status", label: "Status", sortable: true, render: (o) => <StatusBadge value={o.status} /> },
            { key: "customers", label: "Customers", type: "number", sortable: true, align: "right" },
            { key: "active_subscriptions", label: "Active Subs", type: "number", sortable: true, align: "right" },
            { key: "mrr", label: "MRR", type: "money", sortable: true, align: "right", render: (o) => <Money value={o.mrr} className="font-semibold" /> },
          ]}
        />
      </Card>
    </div>
  );
}

function AgentDashboard() {
  const [days, setDays] = useState(30);
  const { data, isLoading, error, isFetching, refetch } = useQuery({
    queryKey: ["dash", "agent", days],
    queryFn: () => dashboardApi.agent(days),
    refetchInterval: 30000,
  });
  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;

  return (
    <div className="space-y-6">
      <PageHeader title="Agent Workspace" subtitle="Your assigned support queue and SLA performance.">
        <DateRangePicker presetDays={days} onPresetChange={setDays} />
        <Button
          variant="secondary"
          size="sm"
          loading={isFetching}
          onClick={() => refetch()}
          leftIcon={<RefreshCw className="size-3.5" />}
        >
          Refresh
        </Button>
      </PageHeader>

      {data.overdue > 0 && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm text-[#B91C1C]"
        >
          <AlertCircle className="size-4 shrink-0 text-[#DC2626]" aria-hidden="true" />
          <span>You have {data.overdue} overdue ticket(s) requiring immediate attention.</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard to="/tickets?status=open" title="Open Tickets" value={data.open_tickets} icon={<LifeBuoy className="size-5" />} />
        <StatCard to="/tickets?status=waiting_customer" title="Waiting on Customer" value={data.waiting_customer} icon={<Clock className="size-5" />} tone="warning" />
        <StatCard to="/tickets?status=escalated" title="Escalated" value={data.escalated} icon={<AlertCircle className="size-5" />} tone="danger" />
        <StatCard to="/tickets?status=resolved" title={`Resolved (${days}d)`} value={data.resolved_in_period} icon={<Activity className="size-5" />} tone="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2" title="Tickets Needing Attention">
          {data.needs_attention.length === 0 ? (
            <EmptyState title="Queue is clear" text="All assigned tickets are resolved or waiting on customer." />
          ) : (
            <ul className="divide-y divide-[#E2E8F0]">
              {data.needs_attention.map((t) => (
                <li key={t.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <Link to={`/tickets/${t.id}`} className="text-sm font-medium text-[#2563EB] hover:text-[#1D4ED8] truncate">
                    #{t.id} · {t.subject}
                  </Link>
                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge value={t.priority} />
                    <StatusBadge value={t.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="My SLA Performance">
          <div className="flex items-center justify-around py-4">
            <SlaRing label="First Response Met" value={data.sla.first_response_met_percent} />
            <SlaRing label="Resolution Met" value={data.sla.resolution_met_percent} />
          </div>
        </Card>
      </div>
    </div>
  );
}

function CustomerDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["dash", "customer"],
    queryFn: dashboardApi.customer,
    refetchInterval: 30000,
  });
  if (isLoading) return <Loading />;
  if (error) return <ErrorBox error={error} />;
  const sub = data.subscription;

  return (
    <div className="space-y-6">
      <PageHeader title="Account Overview" subtitle="Manage your active plan, invoices, and support requests.">
        <Link to="/plans">
          <Button variant="secondary" size="sm">Browse Plans</Button>
        </Link>
        <Link to="/tickets/new">
          <Button size="sm">New Support Ticket</Button>
        </Link>
      </PageHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          to="/subscriptions"
          title="Current Plan"
          value={sub ? sub.plan_name : "No plan"}
          subtitle={sub ? `Renews ${formatDate(sub.next_billing_date || sub.current_period_end)}` : "Choose a plan"}
          icon={<RefreshCw className="size-5" />}
        />
        <StatCard
          to="/invoices"
          title="Amount Due"
          value={<Money value={data.amount_due} />}
          subtitle={`${data.unpaid_invoice_count} unpaid invoice(s)`}
          icon={<CreditCard className="size-5" />}
          tone={data.unpaid_invoice_count ? "warning" : "success"}
        />
        <StatCard
          to="/tickets"
          title="Open Tickets"
          value={data.open_tickets}
          icon={<LifeBuoy className="size-5" />}
        />
        <StatCard
          to="/notifications"
          title="Unread Alerts"
          value={data.unread_notifications}
          icon={<Activity className="size-5" />}
          tone="neutral"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card title="Recent Invoices" actions={<Link to="/invoices" className="text-xs font-medium text-[#2563EB]">View all</Link>}>
          {(data.recent_invoices || []).length === 0 ? <EmptyState title="No invoices" /> : (
            <ul className="divide-y divide-[#E2E8F0]">
              {data.recent_invoices.map((i) => (
                <li key={i.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <Link to={`/invoices/${i.id}`} className="font-medium text-[#2563EB] hover:underline truncate">
                    {i.invoice_number}
                  </Link>
                  <div className="flex items-center gap-2 shrink-0">
                    <Money value={i.total} />
                    <StatusBadge value={i.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent Payments" actions={<Link to="/payments" className="text-xs font-medium text-[#2563EB]">View all</Link>}>
          {(data.recent_payments || []).length === 0 ? <EmptyState title="No payments" /> : (
            <ul className="divide-y divide-[#E2E8F0]">
              {data.recent_payments.map((p) => (
                <li key={p.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <span className="text-[#64748B]">{formatDate(p.created_at)}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <Money value={p.amount} />
                    <StatusBadge value={p.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Recent Support Tickets" actions={<Link to="/tickets" className="text-xs font-medium text-[#2563EB]">View all</Link>}>
          {(data.recent_tickets || []).length === 0 ? <EmptyState title="No tickets" /> : (
            <ul className="divide-y divide-[#E2E8F0]">
              {data.recent_tickets.map((t) => (
                <li key={t.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <Link to={`/tickets/${t.id}`} className="font-medium text-[#0F172A] hover:text-[#2563EB] truncate">
                    #{t.id} {t.subject}
                  </Link>
                  <StatusBadge value={t.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  return {
    [ROLE.SUPER_ADMIN]: <PlatformDashboard />,
    [ROLE.ORG_ADMIN]: <AdminDashboard />,
    [ROLE.AGENT]: <AgentDashboard />,
    [ROLE.CUSTOMER]: <CustomerDashboard />,
  }[user?.role || ROLE.ORG_ADMIN];
}
