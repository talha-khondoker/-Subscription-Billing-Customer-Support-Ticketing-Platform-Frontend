import api, { demoStore } from "./client";
import { mockDb } from "../data/mockStore";

const V1 = "/api/v1";
const data = (p) => p.then((r) => r.data);

export const customerApi = {
  me: () => {
    if (demoStore.isDemo()) return Promise.resolve({ ...mockDb.getState().customers[0] });
    return data(api.get(`${V1}/customers/me`));
  },
  updateMe: (body) => {
    if (demoStore.isDemo()) {
      Object.assign(mockDb.getState().customers[0], body);
      return Promise.resolve({ ...mockDb.getState().customers[0] });
    }
    return data(api.patch(`${V1}/customers/me`, body));
  },
  list: (params = {}) => {
    if (demoStore.isDemo()) {
      let rows = [...mockDb.getState().customers];
      if (params.search) {
        const q = params.search.toLowerCase();
        rows = rows.filter(
          (c) =>
            c.full_name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            (c.company_name || "").toLowerCase().includes(q)
        );
      }
      const page = params.page || 1;
      const size = params.page_size || 10;
      return Promise.resolve({ items: rows.slice((page - 1) * size, page * size), total: rows.length });
    }
    return data(api.get(`${V1}/customers`, { params }));
  },
  create: (body) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const item = {
        id: mockDb.nextId(s.customers),
        is_active: true,
        created_at: mockDb.nowIso(),
        mrr: "0.00",
        plan_name: "Starter",
        ...body,
      };
      s.customers.unshift(item);
      return Promise.resolve(item);
    }
    return data(api.post(`${V1}/customers`, body));
  },
  get: (id) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const c = s.customers.find((x) => x.id === Number(id)) || s.customers[0];
      return Promise.resolve({
        ...c,
        subscriptions: s.subscriptions.filter((x) => x.customer_id === c.id),
        invoices: s.invoices.filter((x) => x.customer_id === c.id),
        payments: s.payments.filter((x) => x.customer_id === c.id),
        tickets: s.tickets.filter((x) => x.customer_id === c.id),
      });
    }
    return data(api.get(`${V1}/customers/${id}`));
  },
  update: (id, body) => {
    if (demoStore.isDemo()) {
      const c = mockDb.getState().customers.find((x) => x.id === Number(id));
      if (c) Object.assign(c, body);
      return Promise.resolve(c);
    }
    return data(api.patch(`${V1}/customers/${id}`, body));
  },
};

export const ticketApi = {
  list: (params = {}) => {
    if (demoStore.isDemo()) {
      let rows = [...mockDb.getState().tickets];
      if (demoStore.getRole() === "customer") rows = rows.filter((t) => t.customer_id === 101);
      if (params.status) rows = rows.filter((t) => t.status === params.status);
      if (params.priority) rows = rows.filter((t) => t.priority === params.priority);
      if (params.category) rows = rows.filter((t) => t.category === params.category);
      if (params.search) {
        const q = params.search.toLowerCase();
        rows = rows.filter(
          (t) =>
            t.subject.toLowerCase().includes(q) ||
            (t.customer_name || "").toLowerCase().includes(q) ||
            String(t.id).includes(q)
        );
      }
      const page = params.page || 1;
      const size = params.page_size || 10;
      return Promise.resolve({ items: rows.slice((page - 1) * size, page * size), total: rows.length });
    }
    return data(api.get(`${V1}/tickets`, { params }));
  },
  get: (id) => {
    if (demoStore.isDemo()) {
      const t = mockDb.getState().tickets.find((x) => x.id === Number(id)) || mockDb.getState().tickets[0];
      return Promise.resolve({ ...t });
    }
    return data(api.get(`${V1}/tickets/${id}`));
  },
  create: (body) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const item = {
        id: mockDb.nextId(s.tickets),
        customer_id: 101,
        customer_name: "Claire Bennett",
        status: "open",
        assigned_agent_id: null,
        assigned_agent_name: null,
        first_response_remaining_seconds: 3600,
        first_responded_at: null,
        first_response_breached: false,
        resolution_remaining_seconds: 28800,
        resolution_breached: false,
        resolved_at: null,
        created_at: mockDb.nowIso(),
        messages: [],
        ...body,
      };
      s.tickets.unshift(item);
      return Promise.resolve(item);
    }
    return data(api.post(`${V1}/tickets`, body));
  },
  update: (id, body) => {
    if (demoStore.isDemo()) {
      const t = mockDb.getState().tickets.find((x) => x.id === Number(id));
      if (t) Object.assign(t, body);
      return Promise.resolve(t);
    }
    return data(api.patch(`${V1}/tickets/${id}`, body));
  },
  assign: (id, agent_id) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const t = s.tickets.find((x) => x.id === Number(id));
      const a = s.users.find((u) => u.id === Number(agent_id));
      if (t && a) {
        t.assigned_agent_id = a.id;
        t.assigned_agent_name = a.full_name;
      }
      return Promise.resolve(t);
    }
    return data(api.post(`${V1}/tickets/${id}/assign`, { agent_id }));
  },
  reply: (id, body) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const t = s.tickets.find((x) => x.id === Number(id));
      const role = demoStore.getRole() || "agent";
      const msg = {
        id: (t?.messages?.length || 0) + 1,
        sender_id: role === "customer" ? 101 : 2,
        sender_name: role === "customer" ? "Claire Bennett" : "Marcus Vance",
        sender_role: role,
        is_internal: false,
        body,
        created_at: mockDb.nowIso(),
      };
      t?.messages.push(msg);
      if (t && !t.first_responded_at && role !== "customer") t.first_responded_at = mockDb.nowIso();
      return Promise.resolve(msg);
    }
    return data(api.post(`${V1}/tickets/${id}/messages`, { body }));
  },
  note: (id, body) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const t = s.tickets.find((x) => x.id === Number(id));
      const role = demoStore.getRole() || "org_admin";
      const msg = {
        id: (t?.messages?.length || 0) + 1,
        sender_id: role === "org_admin" ? 1 : 2,
        sender_name: role === "org_admin" ? "Elena Rostova" : "Marcus Vance",
        sender_role: role,
        is_internal: true,
        body,
        created_at: mockDb.nowIso(),
      };
      t?.messages.push(msg);
      return Promise.resolve(msg);
    }
    return data(api.post(`${V1}/tickets/${id}/notes`, { body }));
  },
  escalate: (id, reason) => {
    if (demoStore.isDemo()) {
      const t = mockDb.getState().tickets.find((x) => x.id === Number(id));
      if (t) t.status = "escalated";
      return Promise.resolve(t);
    }
    return data(api.post(`${V1}/tickets/${id}/escalate`, { reason }));
  },
  resolve: (id, note) => {
    if (demoStore.isDemo()) {
      const t = mockDb.getState().tickets.find((x) => x.id === Number(id));
      if (t) {
        t.status = "resolved";
        t.resolved_at = mockDb.nowIso();
      }
      return Promise.resolve(t);
    }
    return data(api.post(`${V1}/tickets/${id}/resolve`, { note }));
  },
  billingContext: (id) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const t = s.tickets.find((x) => x.id === Number(id)) || s.tickets[0];
      const cust = s.customers.find((c) => c.id === t.customer_id) || s.customers[0];
      const sub = s.subscriptions.find((x) => x.customer_id === cust.id) || null;
      const invoices = s.invoices.filter((i) => i.customer_id === cust.id);
      const payments = s.payments.filter((p) => p.customer_id === cust.id);
      const failedCount = payments.filter((p) => p.status === "failed").length;
      return Promise.resolve({
        alerts: failedCount > 0 ? [`Customer has ${failedCount} failed payment(s) requiring attention.`] : [],
        customer: { id: cust.id, name: cust.full_name, email: cust.email, company_name: cust.company_name },
        subscription: sub,
        invoices,
        payments,
        failed_attempt_count: failedCount,
        failed_attempts: failedCount > 0 ? s.paymentAttempts[402] || [] : [],
        refunds: s.refunds,
        past_tickets: s.tickets.filter((x) => x.customer_id === cust.id && x.id !== t.id),
      });
    }
    return data(api.get(`${V1}/tickets/${id}/billing-context`));
  },
};

export const slaApi = {
  list: () => {
    if (demoStore.isDemo()) return Promise.resolve([...mockDb.getState().slaPolicies]);
    return data(api.get(`${V1}/sla-policies`));
  },
  create: (body) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const item = { id: mockDb.nextId(s.slaPolicies), is_active: true, ...body };
      s.slaPolicies.push(item);
      return Promise.resolve(item);
    }
    return data(api.post(`${V1}/sla-policies`, body));
  },
  update: (id, body) => {
    if (demoStore.isDemo()) {
      const p = mockDb.getState().slaPolicies.find((x) => x.id === Number(id));
      if (p) Object.assign(p, body);
      return Promise.resolve(p);
    }
    return data(api.patch(`${V1}/sla-policies/${id}`, body));
  },
};

export const notificationApi = {
  list: (params = {}) => {
    if (demoStore.isDemo()) {
      let rows = [...mockDb.getState().notifications];
      if (params.unread_only) rows = rows.filter((n) => !n.is_read);
      return Promise.resolve({
        items: rows,
        total: rows.length,
        unread_count: mockDb.getState().notifications.filter((n) => !n.is_read).length,
      });
    }
    return data(api.get(`${V1}/notifications`, { params }));
  },
  unreadCount: () => {
    if (demoStore.isDemo()) {
      return Promise.resolve({
        unread_count: mockDb.getState().notifications.filter((n) => !n.is_read).length,
      });
    }
    return data(api.get(`${V1}/notifications/unread-count`));
  },
  readAll: () => {
    if (demoStore.isDemo()) {
      mockDb.getState().notifications.forEach((n) => {
        n.is_read = true;
      });
      return Promise.resolve({ ok: true });
    }
    return data(api.post(`${V1}/notifications/read-all`));
  },
  read: (id) => {
    if (demoStore.isDemo()) {
      const n = mockDb.getState().notifications.find((x) => x.id === Number(id));
      if (n) n.is_read = true;
      return Promise.resolve(n);
    }
    return data(api.post(`${V1}/notifications/${id}/read`));
  },
};
