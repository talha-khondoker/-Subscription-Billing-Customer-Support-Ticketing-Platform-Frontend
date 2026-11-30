import api, { demoStore } from "./client";
import { DEMO_USERS, mockDb } from "../data/mockStore";

const V1 = "/api/v1";
const data = (p) => p.then((r) => r.data);

export const authApi = {
  login: (email, password) =>
    data(
      api.post(`${V1}/auth/login`, new URLSearchParams({ username: email, password }), {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      })
    ),
  register: (body) => data(api.post(`${V1}/auth/register`, body)),
  registerOrganization: (body) => data(api.post(`${V1}/auth/register-organization`, body)),
  me: () => {
    if (demoStore.isDemo()) return Promise.resolve(DEMO_USERS[demoStore.getRole()] || DEMO_USERS.org_admin);
    return data(api.get(`${V1}/auth/me`));
  },
  updateMe: (body) => {
    if (demoStore.isDemo()) {
      const role = demoStore.getRole() || "org_admin";
      Object.assign(DEMO_USERS[role], body);
      return Promise.resolve({ ...DEMO_USERS[role] });
    }
    return data(api.patch(`${V1}/auth/me`, body));
  },
  changePassword: (body) => {
    if (demoStore.isDemo()) return Promise.resolve({ ok: true });
    return data(api.post(`${V1}/auth/change-password`, body));
  },
  forgotPassword: (body) => data(api.post(`${V1}/auth/forgot-password`, body)),
  resetPassword: (body) => data(api.post(`${V1}/auth/reset-password`, body)),
};

export const orgApi = {
  list: (params = {}) => {
    if (demoStore.isDemo()) {
      const orgs = mockDb.getState().organizations;
      return Promise.resolve({ items: orgs, total: orgs.length });
    }
    return data(api.get(`${V1}/organizations`, { params }));
  },
  publicList: () => {
    if (demoStore.isDemo()) return Promise.resolve(mockDb.getState().organizations);
    return data(api.get(`${V1}/organizations/public`));
  },
  me: () => {
    if (demoStore.isDemo()) return Promise.resolve({ ...mockDb.getState().organization });
    return data(api.get(`${V1}/organizations/me`));
  },
  updateMine: (body) => {
    if (demoStore.isDemo()) {
      Object.assign(mockDb.getState().organization, body);
      return Promise.resolve({ ...mockDb.getState().organization });
    }
    return data(api.patch(`${V1}/organizations/me`, body));
  },
  create: (body) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const item = {
        id: mockDb.nextId(s.organizations),
        name: body.name,
        status: "active",
        customers: 0,
        active_subscriptions: 0,
        mrr: "0.00",
      };
      s.organizations.unshift(item);
      return Promise.resolve(item);
    }
    return data(api.post(`${V1}/organizations`, body));
  },
  update: (id, body) => {
    if (demoStore.isDemo()) {
      const org = mockDb.getState().organizations.find((o) => o.id === Number(id));
      if (org) Object.assign(org, body);
      return Promise.resolve(org);
    }
    return data(api.patch(`${V1}/organizations/${id}`, body));
  },
};

export const userApi = {
  listAll: async () => {
    if (demoStore.isDemo()) return [...mockDb.getState().users];
    try {
      const agents = await data(api.get(`${V1}/users/agents`));
      return agents.map((a) => ({ ...a, role: a.role || "agent", department: a.department || "Support" }));
    } catch {
      return [...mockDb.getState().users];
    }
  },
  agents: () => {
    if (demoStore.isDemo()) return Promise.resolve(mockDb.getState().users.filter((u) => u.role === "agent"));
    return data(api.get(`${V1}/users/agents`));
  },
  createAgent: (body) => {
    if (demoStore.isDemo()) {
      const s = mockDb.getState();
      const user = {
        id: mockDb.nextId(s.users),
        full_name: body.full_name,
        email: body.email,
        role: body.role || "agent",
        department: body.department || "Support",
        is_active: true,
        created_at: mockDb.nowIso(),
        last_active: mockDb.nowIso(),
      };
      s.users.unshift(user);
      return Promise.resolve(user);
    }
    return data(api.post(`${V1}/users/agents`, body));
  },
  update: (id, body) => {
    if (demoStore.isDemo()) {
      const u = mockDb.getState().users.find((x) => x.id === Number(id));
      if (u) Object.assign(u, body);
      return Promise.resolve(u);
    }
    return data(api.patch(`${V1}/users/${id}`, body));
  },
};
