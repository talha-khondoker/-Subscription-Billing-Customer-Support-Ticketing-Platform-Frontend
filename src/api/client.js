import axios from "axios";

const TOKEN_KEY = "subflow_token";
const DEMO_ROLE_KEY = "subflow_demo_role";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (t) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

export const demoStore = {
  getRole: () => localStorage.getItem(DEMO_ROLE_KEY),
  setRole: (role) => localStorage.setItem(DEMO_ROLE_KEY, role),
  clear: () => localStorage.removeItem(DEMO_ROLE_KEY),
  isDemo: () => !!localStorage.getItem(DEMO_ROLE_KEY),
};

const DEFAULT_PROD_API_URL = "https://subscription-billing-customer-support-466f.onrender.com";
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || (import.meta.env.PROD ? DEFAULT_PROD_API_URL : "")
)
  .trim()
  .replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 65000,
});

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error) => {
    const url = error.config?.url || "";
    if (!demoStore.isDemo() && error.response?.status === 401 && !url.includes("/auth/login")) {
      tokenStore.clear();
      if (window.location.pathname !== "/login") window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
