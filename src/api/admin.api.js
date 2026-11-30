import api, { demoStore } from "./client";
import { mockDb } from "../data/mockStore";

const V1 = "/api/v1";
const data = (p) => p.then((r) => r.data);

export const dashboardApi = {
  platform: () => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      return Promise.resolve({
        organizations_total: s.organizations.length,
        organizations_active: s.organizations.filter((o) => o.status === "active").length,
        organizations_disabled: s.organizations.filter((o) => o.status === "disabled").length,
        total_customers: 313,
        total_users: 42,
        platform_mrr: "97500.00",
        platform_arr: "1170000.00",
        active_subscriptions: 275,
        open_tickets: 19,
        failed_payments: 3,
        top_organizations: s.organizations,
      });
    }
    return data(api.get(`${V1}/dashboard/platform`));
  },
  admin: (days = 30) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const activeSubs = s.subscriptions.filter((x) => x.status === "active").length;
      const pausedSubs = s.subscriptions.filter((x) => x.status === "paused").length;
      const pastDueSubs = s.subscriptions.filter((x) => x.status === "past_due").length;
      const failedPayments = s.payments.filter((p) => p.status === "failed");
      const pendingPayments = s.payments.filter((p) => p.status === "pending");
      const openTickets = s.tickets.filter((t) => !["resolved", "closed"].includes(t.status));
      return Promise.resolve({
        revenue: {
          mrr: "48250.00",
          arr: "579000.00",
          collected: days >= 90 ? "137620.00" : "49120.00",
          refunded: "50.00",
          net: days >= 90 ? "137570.00" : "49070.00",
          by_month: s.revenueSeries,
        },
        subscriptions: {
          active: activeSubs + 129,
          paused: pausedSubs + 3,
          past_due: pastDueSubs + 2,
          cancelled_in_period: 2,
          churn_rate_percent: 1.5,
        },
        customers: {
          total: s.customers.length + 140,
          active: s.customers.filter((c) => c.is_active).length + 135,
          new_in_period: 18,
        },
        payments: {
          pending_count: pendingPayments.length,
          pending_amount: "160.92",
          failed_count: failedPayments.length,
          failed_amount: "538.92",
          recovered_count: 4,
          recovered_amount: "1196.00",
        },
        tickets: {
          open: openTickets.length,
          unassigned: openTickets.filter((t) => !t.assigned_agent_id).length,
          escalated: openTickets.filter((t) => t.status === "escalated").length,
        },
        sla: {
          first_response_met_percent: 96.4,
          resolution_met_percent: 93.8,
          breached_open_tickets: 0,
        },
        recent_activity: s.recentActivity,
      });
    }
    return data(api.get(`${V1}/dashboard/admin`, { params: { days } }));
  },
  agent: (days = 30) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const openTickets = s.tickets.filter((t) => !["resolved", "closed"].includes(t.status));
      return Promise.resolve({
        overdue: 0,
        open_tickets: openTickets.length,
        waiting_customer: s.tickets.filter((t) => t.status === "waiting_customer").length,
        escalated: s.tickets.filter((t) => t.status === "escalated").length,
        resolved_in_period: s.tickets.filter((t) => t.status === "resolved").length + (days >= 30 ? 18 : 6),
        needs_attention: openTickets,
        sla: { first_response_met_percent: 97.2, resolution_met_percent: 94.5 },
      });
    }
    return data(api.get(`${V1}/dashboard/agent`, { params: { days } }));
  },
  customer: () => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const sub = s.subscriptions.find((x) => x.customer_id === 101);
      const invs = s.invoices.filter((i) => i.customer_id === 101);
      const pays = s.payments.filter((p) => p.customer_id === 101);
      const tix = s.tickets.filter((t) => t.customer_id === 101);
      return Promise.resolve({
        subscription: sub,
        amount_due: "0.00",
        unpaid_invoice_count: invs.filter((i) => ["open", "failed"].includes(i.status)).length,
        has_failed_payment: pays.some((p) => p.status === "failed"),
        open_tickets: tix.filter((t) => !["resolved", "closed"].includes(t.status)).length,
        unread_notifications: s.notifications.filter((n) => !n.is_read).length,
        recent_invoices: invs,
        recent_payments: pays,
        recent_tickets: tix,
      });
    }
    return data(api.get(`${V1}/dashboard/customer`));
  },
  reports: async (days = 30) => {
    const s = mockDb.getState();
    return {
      periodDays: days,
      revenueSeries: s.revenueSeries,
      planBreakdown: s.plans.map((p) => ({
        id: p.id,
        name: p.name,
        subscribers: p.subscribers_count || 12,
        mrr: Number(p.price) * (p.billing_period === "yearly" ? 1 / 12 : 1) * (p.subscribers_count || 12),
      })),
      topCustomers: s.customers.slice(0, 6),
      kpis: {
        netRevenueRetention: "108.4%",
        avgRevenuePerUser: "$326.01",
        ltv: "$9,780.00",
        grossChurn: "1.5%",
        avgFirstResponse: "24m",
        csatScore: "98.2%",
      },
    };
  },
};

export const auditApi = {
  list: (params = {}) => {
    if (demoStore.isDemo()) {
      let rows = [...mockDb.getState().auditLogs];
      if (params.entity) rows = rows.filter((l) => l.entity_type.includes(params.entity.toLowerCase()));
      return Promise.resolve({ items: rows, total: rows.length });
    }
    return data(api.get(`${V1}/audit-logs`, { params }));
  },
};

export const healthApi = {
  check: () => data(api.get("/health", { timeout: 5000 })),
};

export const adminToolsApi = {
  getMockConfig: () => {
    if (demoStore.isDemo()) return Promise.resolve({ mode: mockDb.getState().mockGatewayMode });
    return data(api.get(`${V1}/gateway/mock-config`));
  },
  setMockConfig: (mode) => {
    if (demoStore.isDemo()) {
      mockDb.getState().mockGatewayMode = mode;
      return Promise.resolve({ mode });
    }
    return data(api.put(`${V1}/gateway/mock-config`, { mode }));
  },
  runRenewals: () => {
    if (demoStore.isDemo()) return Promise.resolve({ processed: 4, renewed: 4 });
    return data(api.post(`${V1}/admin/jobs/run-renewals`));
  },
  runRetries: () => {
    if (demoStore.isDemo()) return Promise.resolve({ retried: 2, recovered: 1 });
    return data(api.post(`${V1}/admin/jobs/run-retries`));
  },
  runSlaCheck: () => {
    if (demoStore.isDemo()) return Promise.resolve({ checked: 5, warnings_sent: 1 });
    return data(api.post(`${V1}/admin/jobs/run-sla-check`));
  },
};

export const searchApi = {
  query: (q) => data(api.get(`${V1}/search`, { params: { q } })),
};
