import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  LogOut,
  Menu,
  Settings,
  Shield,
  Sparkles,
  User,
} from "lucide-react";
import { notificationApi, searchApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { ROLE, ROLE_LABEL } from "../../constants/enums";
import { mockDb } from "../../data/mockStore";
import { useDebounce } from "../../hooks/useDebounce";
import { formatDateTime } from "../../utils/format";
import { Dropdown, DropdownDivider, DropdownItem } from "../ui/Dropdown";
import { SearchBar } from "../ui/SearchBar";

const ROUTE_LABELS = {
  dashboard: "Dashboard",
  subscriptions: "Subscriptions",
  plans: "Plans & Pricing",
  customers: "Customers",
  invoices: "Invoices",
  payments: "Payments",
  tickets: "Support Tickets",
  new: "New Ticket",
  reports: "Reports & Analytics",
  users: "User Management",
  agents: "User Management",
  "sla-policies": "SLA Policies",
  "audit-logs": "Audit Logs",
  organizations: "Organizations",
  "demo-tools": "Demo Tools",
  notifications: "Notifications",
  settings: "Settings",
  profile: "Settings & Profile",
};

function Breadcrumbs() {
  const { pathname } = useLocation();
  const segments = pathname.split("/").filter(Boolean);

  const crumbs = segments.map((seg, idx) => {
    const to = "/" + segments.slice(0, idx + 1).join("/");
    const label = ROUTE_LABELS[seg] || (/^\d+$/.test(seg) ? `#${seg}` : seg);
    return { to, label, isLast: idx === segments.length - 1 };
  });

  return (
    <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-1.5 text-sm min-w-0">
      <Link
        to="/dashboard"
        className="text-[#64748B] hover:text-[#0F172A] transition-colors font-medium shrink-0"
      >
        Workspace
      </Link>
      {crumbs.map((c) => (
        <span key={c.to} className="flex items-center gap-1.5 min-w-0">
          <ChevronRight className="size-3.5 text-[#94A3B8] shrink-0" aria-hidden="true" />
          {c.isLast ? (
            <span className="font-semibold text-[#0F172A] truncate" aria-current="page">
              {c.label}
            </span>
          ) : (
            <Link
              to={c.to}
              className="text-[#64748B] hover:text-[#0F172A] transition-colors truncate"
            >
              {c.label}
            </Link>
          )}
        </span>
      ))}
    </nav>
  );
}

function GlobalSearch() {
  const { isDemoMode } = useAuth();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query.trim(), 220);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        boxRef.current?.querySelector("input")?.focus();
        setOpen(true);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  const liveSearch = useQuery({
    queryKey: ["global-search", debouncedQuery],
    queryFn: () => searchApi.query(debouncedQuery),
    enabled: !isDemoMode && debouncedQuery.length >= 1,
    staleTime: 15_000,
  });

  const demoResults = useMemo(() => {
    if (!isDemoMode) return [];
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const s = mockDb.getState();
    const out = [];
    s.customers
      .filter((c) => c.full_name.toLowerCase().includes(q) || c.company_name.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((c) => out.push({ id: `c-${c.id}`, type: "Customer", title: c.full_name, sub: c.company_name, to: `/customers/${c.id}` }));
    s.invoices
      .filter((i) => i.invoice_number.toLowerCase().includes(q) || i.customer_name.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((i) => out.push({ id: `i-${i.id}`, type: "Invoice", title: i.invoice_number, sub: `${i.customer_name} · $${i.total}`, to: `/invoices/${i.id}` }));
    s.tickets
      .filter((t) => t.subject.toLowerCase().includes(q) || String(t.id).includes(q))
      .slice(0, 2)
      .forEach((t) => out.push({ id: `t-${t.id}`, type: "Ticket", title: `#${t.id} ${t.subject}`, sub: t.customer_name, to: `/tickets/${t.id}` }));
    return out;
  }, [isDemoMode, query]);

  const results = isDemoMode ? demoResults : liveSearch.data?.items || [];

  return (
    <div ref={boxRef} className="relative w-full max-w-xs hidden sm:block">
      <SearchBar
        size="sm"
        value={query}
        onChange={(v) => {
          setQuery(v);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search customers, invoices, tickets…"
        ariaLabel="Global search"
        shortcutHint="⌘K"
      />
      {open && query.trim() && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-40 rounded-xl border border-[#E2E8F0] bg-white p-1.5 shadow-lg">
          {!isDemoMode && liveSearch.isFetching ? (
            <div className="px-3 py-4 text-center text-xs text-[#64748B]">Searching…</div>
          ) : results.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-[#64748B]">
              No quick matches for &ldquo;{query}&rdquo;
            </div>
          ) : (
            <ul className="divide-y divide-[#F1F5F9]">
              {results.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(r.to);
                      setQuery("");
                      setOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left hover:bg-[#F8FAFC] cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-[#0F172A] truncate">{r.title}</div>
                      <div className="text-[11px] text-[#64748B] truncate">{r.sub}</div>
                    </div>
                    <span className="rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-medium text-[#64748B] shrink-0">
                      {r.type}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function NotificationMenu() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["navbar-notifications"],
    queryFn: () => notificationApi.list({ page: 1, page_size: 5 }),
    refetchInterval: 30000,
  });
  const markAll = useMutation({
    mutationFn: notificationApi.readAll,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["navbar-notifications"] });
      qc.invalidateQueries({ queryKey: ["notifications"] });
      qc.invalidateQueries({ queryKey: ["unread-count"] });
    },
  });

  const items = data?.items || [];
  const unread = data?.unread_count ?? items.filter((n) => !n.is_read).length;

  return (
    <Dropdown
      align="end"
      widthClass="w-80 sm:w-96"
      trigger={
        <button
          type="button"
          aria-label={`Notifications (${unread} unread)`}
          className="relative inline-flex items-center justify-center size-9 rounded-lg border border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <Bell className="size-4" aria-hidden="true" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#DC2626] text-[10px] font-bold text-white tabular-nums">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </button>
      }
    >
      {({ close }) => (
        <div className="p-1">
          <div className="flex items-center justify-between px-2.5 py-2 border-b border-[#E2E8F0]">
            <span className="text-xs font-semibold text-[#0F172A]">Notifications</span>
            {unread > 0 && (
              <button
                type="button"
                onClick={() => markAll.mutate()}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB] hover:text-[#1D4ED8] cursor-pointer"
              >
                <CheckCheck className="size-3.5" aria-hidden="true" />
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-[#F1F5F9]">
            {items.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#64748B]">All caught up.</div>
            ) : (
              items.slice(0, 5).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    close();
                    navigate("/notifications");
                  }}
                  className="flex w-full items-start gap-2.5 px-2.5 py-2.5 text-left hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                >
                  <span
                    className={`mt-1.5 size-2 rounded-full shrink-0 ${
                      n.is_read ? "bg-[#CBD5E1]" : "bg-[#2563EB]"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-medium text-[#0F172A] truncate">{n.title}</div>
                    <div className="text-[11px] text-[#64748B] line-clamp-2 mt-0.5">{n.message}</div>
                    <div className="text-[10px] text-[#94A3B8] mt-1">{formatDateTime(n.created_at)}</div>
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="border-t border-[#E2E8F0] pt-1.5 mt-1">
            <button
              type="button"
              onClick={() => {
                close();
                navigate("/notifications");
              }}
              className="w-full rounded-lg py-1.5 text-center text-xs font-medium text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </Dropdown>
  );
}

export function Navbar({ onOpenMobileSidebar, mobileOpen = false }) {
  const { user, isDemoMode, switchDemoRole, logout } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const initials = (user?.full_name || "U")
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleRoleSwitch = (role) => {
    switchDemoRole(role);
    qc.invalidateQueries();
    navigate("/dashboard");
  };

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[#E2E8F0] bg-white/95 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-4 print:hidden">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-controls="mobile-sidebar-drawer"
          aria-expanded={mobileOpen}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center size-9 rounded-lg border border-[#E2E8F0] bg-white text-[#0F172A] hover:bg-[#F8FAFC] cursor-pointer"
        >
          <Menu className="size-4" aria-hidden="true" />
        </button>
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3 flex-1 justify-end min-w-0">
        <GlobalSearch />

        {isDemoMode && (
          <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-2.5 py-1 text-xs font-medium text-[#1D4ED8] shrink-0">
            <Sparkles className="size-3" aria-hidden="true" />
            Demo Workspace
          </span>
        )}

        {user?.role !== ROLE.SUPER_ADMIN && <NotificationMenu />}

        <Dropdown
          align="end"
          widthClass="w-60"
          trigger={
            <button
              type="button"
              aria-label="Account menu"
              className="inline-flex items-center gap-2.5 rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 hover:bg-[#F8FAFC] transition-colors cursor-pointer"
            >
              <span className="size-7 rounded-full bg-[#2563EB] text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {initials}
              </span>
              <span className="hidden sm:flex flex-col items-start leading-tight text-left max-w-[130px]">
                <span className="text-xs font-semibold text-[#0F172A] truncate w-full">
                  {user?.full_name}
                </span>
                <span className="text-[11px] text-[#64748B] truncate w-full">
                  {ROLE_LABEL[user?.role]}
                </span>
              </span>
              <ChevronDown className="size-3.5 text-[#64748B] shrink-0" aria-hidden="true" />
            </button>
          }
        >
          <div className="px-3 py-2 border-b border-[#E2E8F0] mb-1">
            <div className="text-xs font-semibold text-[#0F172A] truncate">{user?.full_name}</div>
            <div className="text-[11px] text-[#64748B] truncate">{user?.email}</div>
          </div>

          <DropdownItem icon={<User className="size-4" />} onClick={() => navigate("/profile")}>
            My Profile
          </DropdownItem>
          <DropdownItem icon={<Settings className="size-4" />} onClick={() => navigate("/settings")}>
            Settings
          </DropdownItem>

          {isDemoMode && (
            <>
              <DropdownDivider />
              <div className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#64748B]">
                Switch Demo Role
              </div>
              {Object.entries(ROLE_LABEL).map(([rKey, rLabel]) => (
                <DropdownItem
                  key={rKey}
                  icon={<Shield className="size-3.5" />}
                  onClick={() => handleRoleSwitch(rKey)}
                  className={user?.role === rKey ? "bg-[#EFF6FF] text-[#2563EB] font-semibold" : ""}
                >
                  {rLabel}
                </DropdownItem>
              ))}
            </>
          )}

          <DropdownDivider />
          <DropdownItem
            danger
            icon={<LogOut className="size-4 text-[#DC2626]" />}
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            Sign out
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
}

export default Navbar;
