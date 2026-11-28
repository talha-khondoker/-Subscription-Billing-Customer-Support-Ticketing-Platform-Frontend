# SubFlow Frontend

Multi-tenant Subscription Billing & Customer Support Ticketing web application built with **React 18**, **Vite 6**, **Tailwind CSS v4**, **daisyUI v5**, **React Router v6**, **TanStack Query v5**, and **Axios**.

---

## Folder Structure

```text
frontend/
├── public/
│   └── _redirects           # Netlify SPA fallback (/* /index.html 200)
├── src/
│   ├── api/                 # Axios client + domain API modules
│   │   ├── admin.api.js
│   │   ├── auth.api.js
│   │   ├── billing.api.js
│   │   ├── client.js
│   │   ├── index.js
│   │   └── support.api.js
│   ├── components/
│   │   ├── common/          # Reusable UI primitives & ProtectedRoute
│   │   └── layout/          # Public navbar/footer & AuthShell
│   ├── constants/           # Shared role & status enums
│   ├── context/             # AuthContext
│   ├── hooks/               # useTheme (dark/light persistence)
│   ├── layouts/             # DashboardLayout
│   ├── pages/               # Domain-grouped pages (home, auth, dashboard, billing, support, admin, platform, account, errors)
│   ├── routes/              # AppRoutes.jsx
│   ├── utils/               # Currency, UTC date & error formatters
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── Dockerfile
├── index.html
├── netlify.toml
├── nginx.conf
├── package.json
├── STRUCTURE.txt
└── vite.config.js
```

---

## Environment Variables

Copy `.env.example` to `.env` for production builds (leave `VITE_API_URL` empty in local development to use the Vite dev proxy):

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `VITE_API_URL` | Backend base URL for deployed frontend | `https://subscription-billing-customer-support.onrender.com` |
| `VITE_CURRENCY` | Display currency code | `USD` |
| `VITE_BACKEND_URL` | Vite dev proxy target (`vite.config.js`) | `http://localhost:8000` |

---

## Local Development

```bash
npm install
npm run dev        # http://localhost:5173
```

Start the FastAPI backend on `http://localhost:8000` first. Vite proxies `/api` and `/health` to it automatically so CORS is not required locally.

---

## Production Build & Deployment

### Netlify
- `netlify.toml` and `public/_redirects` configure `npm run build` (`dist/`) and SPA fallback routing (`/* /index.html 200`).
- Set `VITE_API_URL` in Netlify Environment Variables, and ensure the backend `CORS_ORIGINS` includes your Netlify origin.

### Docker
```bash
docker build --build-arg VITE_API_URL=https://your-backend.onrender.com -t subflow-frontend .
docker run -p 8080:80 subflow-frontend
```

---

## Roles & Features

| Role | Access |
| :--- | :--- |
| **Super Admin** | Platform dashboard, Organizations, Audit logs, Profile |
| **Org Admin** | Business dashboard, Plans, Subscriptions, Customers, Invoices, Payments/Refunds, Tickets, Agents, SLA policies, Audit logs, Demo tools |
| **Support Agent** | Agent dashboard, Ticket queue + Billing-to-Ticket context, Customers, Subscriptions, Invoices, Payments, Plans, Notifications |
| **Customer** | Customer dashboard, Plans, My subscription (Proration preview, Change plan, Pause/Resume, Cancel with reason), Invoices (+ Print/Save PDF), Payments, Support tickets, Notifications |
