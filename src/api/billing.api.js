import api, { demoStore } from "./client";
import { mockDb } from "../data/mockStore";

const V1 = "/api/v1";
const PLANS = `${V1}/plans`;
const SUBS = `${V1}/subscriptions`;

const data = (p) => p.then((r) => r.data);
const paged = (d) => (Array.isArray(d) ? { items: d, total: d.length } : d);

export const planApi = {
  list: () => {
    if (demoStore.isDemo()) return Promise.resolve([...mockDb.getState().plans]);
    return data(api.get(PLANS));
  },
  create: (body) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const item = {
        id: mockDb.nextId(s.plans),
        is_active: true,
        subscribers_count: 0,
        features: body.features || ["Standard billing automation", "Email & portal support"],
        ...body,
      };
      s.plans.push(item);
      return Promise.resolve(item);
    }
    return data(api.post(PLANS, body));
  },
  update: (id, body) => {
    if (demoStore.isDemo()) {
      const p = mockDb.getState().plans.find((x) => x.id === Number(id));
      if (p) Object.assign(p, body);
      return Promise.resolve(p);
    }
    return data(api.patch(`${PLANS}/${id}`, body));
  },
  setStatus: (id, is_active) => {
    if (demoStore.isDemo()) {
      const p = mockDb.getState().plans.find((x) => x.id === Number(id));
      if (p) p.is_active = is_active;
      return Promise.resolve(p);
    }
    return data(api.patch(`${PLANS}/${id}`, { is_active }));
  },
};

export const subApi = {
  list: (params = {}) => {
    if (demoStore.isDemo()) {
      let rows = [...mockDb.getState().subscriptions];
      if (params.subscription_status) rows = rows.filter((r) => r.status === params.subscription_status);
      return Promise.resolve(rows);
    }
    return data(api.get(SUBS, { params }));
  },
  mine: () => {
    if (demoStore.isDemo()) {
      return Promise.resolve(mockDb.getState().subscriptions.filter((s) => s.customer_id === 101));
    }
    return data(api.get(`${SUBS}/me`));
  },
  create: (plan_id, customer_id = 101) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const plan = s.plans.find((p) => p.id === Number(plan_id)) || s.plans[0];
      const cust = s.customers.find((c) => c.id === Number(customer_id)) || s.customers[0];
      const now = Date.now();
      const periodMs = plan.billing_period === "yearly" ? 365 * 86400000 : 30 * 86400000;
      const item = {
        id: mockDb.nextId(s.subscriptions),
        customer_id: cust.id,
        customer_name: cust.full_name,
        company_name: cust.company_name,
        plan_id: plan.id,
        plan_name: plan.name,
        plan_price: plan.price,
        billing_period: plan.billing_period,
        status: "active",
        start_date: new Date(now).toISOString().replace("Z", ""),
        current_period_start: new Date(now).toISOString().replace("Z", ""),
        current_period_end: new Date(now + periodMs).toISOString().replace("Z", ""),
        next_billing_date: new Date(now + periodMs).toISOString().replace("Z", ""),
        cancel_at_period_end: false,
      };
      s.subscriptions.unshift(item);
      return Promise.resolve(item);
    }
    return data(api.post(SUBS, { plan_id }));
  },
  previewChangePlan: (id, new_plan_id) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const sub = s.subscriptions.find((x) => x.id === Number(id));
      const newPlan = s.plans.find((p) => p.id === Number(new_plan_id));
      const remaining = 18;
      const period = 30;
      const credit = ((Number(sub?.plan_price || 0) * remaining) / period).toFixed(2);
      const charge = ((Number(newPlan?.price || 0) * remaining) / period).toFixed(2);
      const diff = Number(charge) - Number(credit);
      const tax = Math.max(0, diff * 0.08).toFixed(2);
      return Promise.resolve({
        remaining_days: remaining,
        period_days: period,
        current_plan_name: sub?.plan_name,
        new_plan_name: newPlan?.name,
        credit,
        charge,
        tax_percent: newPlan?.tax_percent || "8.00",
        tax_amount: tax,
        total_due_today: (diff + Number(tax)).toFixed(2),
        next_billing_date: sub?.next_billing_date || sub?.current_period_end,
        period_resets: false,
      });
    }
    return data(api.post(`${SUBS}/${id}/change-plan/preview`, { new_plan_id }));
  },
  changePlan: (id, new_plan_id) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const sub = s.subscriptions.find((x) => x.id === Number(id));
      const newPlan = s.plans.find((p) => p.id === Number(new_plan_id));
      if (sub && newPlan) {
        sub.plan_id = newPlan.id;
        sub.plan_name = newPlan.name;
        sub.plan_price = newPlan.price;
        sub.billing_period = newPlan.billing_period;
      }
      return Promise.resolve(sub);
    }
    return data(api.post(`${SUBS}/${id}/change-plan`, { new_plan_id }));
  },
  pause: (id) => {
    if (demoStore.isDemo()) {
      const sub = mockDb.getState().subscriptions.find((x) => x.id === Number(id));
      if (sub) sub.status = "paused";
      return Promise.resolve(sub);
    }
    return data(api.post(`${SUBS}/${id}/pause`));
  },
  resume: (id) => {
    if (demoStore.isDemo()) {
      const sub = mockDb.getState().subscriptions.find((x) => x.id === Number(id));
      if (sub) sub.status = "active";
      return Promise.resolve(sub);
    }
    return data(api.post(`${SUBS}/${id}/resume`));
  },
  cancel: (id, at_period_end = true, reason = null) => {
    if (demoStore.isDemo()) {
      const sub = mockDb.getState().subscriptions.find((x) => x.id === Number(id));
      if (sub) {
        if (at_period_end && sub.status === "active") {
          sub.cancel_at_period_end = true;
        } else {
          sub.status = "cancelled";
          sub.cancelled_at = mockDb.nowIso();
        }
        if (reason) sub.cancel_reason = reason;
      }
      return Promise.resolve(sub);
    }
    return data(api.post(`${SUBS}/${id}/cancel`, { at_period_end, ...(reason ? { reason } : {}) }));
  },
};

export const invoiceApi = {
  mine: (params = {}) => {
    if (demoStore.isDemo()) {
      let rows = mockDb.getState().invoices.filter((i) => i.customer_id === 101);
      if (params.status) rows = rows.filter((r) => r.status === params.status);
      return Promise.resolve({ items: rows, total: rows.length });
    }
    return data(api.get(`${V1}/invoices/me`, { params })).then(paged);
  },
  list: (params = {}) => {
    if (demoStore.isDemo()) {
      let rows = [...mockDb.getState().invoices];
      if (params.status) rows = rows.filter((r) => r.status === params.status);
      const page = params.page || 1;
      const size = params.page_size || 10;
      return Promise.resolve({ items: rows.slice((page - 1) * size, page * size), total: rows.length });
    }
    return data(api.get(`${V1}/invoices`, { params })).then(paged);
  },
  get: (id) => {
    if (demoStore.isDemo()) {
      return Promise.resolve(mockDb.getState().invoices.find((i) => i.id === Number(id)) || mockDb.getState().invoices[0]);
    }
    return data(api.get(`${V1}/invoices/${id}`));
  },
  pay: (id) => {
    if (demoStore.isDemo()) {
      const inv = mockDb.getState().invoices.find((i) => i.id === Number(id));
      if (inv) {
        inv.status = "paid";
        inv.paid_at = mockDb.nowIso();
      }
      return Promise.resolve(inv);
    }
    return data(api.post(`${V1}/invoices/${id}/pay`));
  },
};

export const paymentApi = {
  mine: (params = {}) => {
    if (demoStore.isDemo()) {
      let rows = mockDb.getState().payments.filter((p) => p.customer_id === 101);
      if (params.status) rows = rows.filter((r) => r.status === params.status);
      return Promise.resolve({ items: rows, total: rows.length });
    }
    return data(api.get(`${V1}/payments/me`, { params })).then(paged);
  },
  list: (params = {}) => {
    if (demoStore.isDemo()) {
      let rows = [...mockDb.getState().payments];
      if (params.status) rows = rows.filter((r) => r.status === params.status);
      const page = params.page || 1;
      const size = params.page_size || 10;
      return Promise.resolve({ items: rows.slice((page - 1) * size, page * size), total: rows.length });
    }
    return data(api.get(`${V1}/payments`, { params })).then(paged);
  },
  attempts: (id) => {
    if (demoStore.isDemo()) {
      return Promise.resolve(mockDb.getState().paymentAttempts[Number(id)] || []);
    }
    return data(api.get(`${V1}/payments/${id}/attempts`));
  },
  refund: (id, body) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const p = s.payments.find((x) => x.id === Number(id));
      if (p) p.status = "refunded";
      const r = {
        id: mockDb.nextId(s.refunds),
        payment_id: Number(id),
        invoice_id: p?.invoice_id || 301,
        amount: body.amount,
        reason: body.reason || "Customer requested refund",
        status: "succeeded",
        created_at: mockDb.nowIso(),
      };
      s.refunds.unshift(r);
      return Promise.resolve(r);
    }
    return data(api.post(`${V1}/payments/${id}/refund`, body));
  },
  refunds: (params = {}) => {
    if (demoStore.isDemo()) {
      const rows = mockDb.getState().refunds;
      return Promise.resolve({ items: rows, total: rows.length });
    }
    return data(api.get(`${V1}/refunds`, { params })).then(paged);
  },
};
