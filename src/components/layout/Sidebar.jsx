import { useEffect, useRef } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  Layers,
  LayoutDashboard,
  LifeBuoy,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  Users,
  UserCog,
  Wrench,
  X,
} from "lucide-react";
import { ROLE } from "../../constants/enums";

export function getNavGroups(role) {
  if (role === ROLE.SUPER_ADMIN) {
    return [
      {
        label: "Platform",
        items: [
          { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { to: "/organizations", label: "Organizations", icon: Building2 },
          { to: "/reports", label: "Reports & Analytics", icon: BarChart3 },
          { to: "/audit-logs", label: "Audit Logs", icon: Activity },
        ],
      },
      {
        label: "Account",
        items: [{ to: "/settings", label: "Settings", icon: Settings }],
      },
    ];
  }

  if (role === ROLE.AGENT) {
    return [
      {
        label: "Overview",
        items: [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
      },
      {
        label: "Support & Customers",
        items: [
          { to: "/tickets", label: "Support Tickets", icon: LifeBuoy },
          { to: "/customers", label: "Customers", icon: Users },
          { to: "/notifications", label: "Notifications", icon: Bell },
        ],
      },
      {
        label: "Billing Context",
        items: [
          { to: "/subscriptions", label: "Subscriptions", icon: RefreshCw },
          { to: "/invoices", label: "Invoices", icon: FileText },
          { to: "/payments", label: "Payments", icon: CreditCard },
          { to: "/plans", label: "Plans & Pricing", icon: Package },
        ],
      },
      {
        label: "Account",
        items: [{ to: "/settings", label: "Settings", icon: Settings }],
      },
    ];
  }

  if (role === ROLE.CUSTOMER) {
    return [
      {
        label: "Overview",
        items: [{ to: "/dashboard", label: "Dashboard", icon: LayoutDashboard }],
      },
      {
        label: "Billing",
        items: [
          { to: "/subscriptions", label: "Subscriptions", icon: RefreshCw },
          { to: "/plans", label: "Plans & Pricing", icon: Package },
          { to: "/invoices", label: "Invoices", icon: FileText },
          { to: "/payments", label: "Payments", icon: CreditCard },
        ],
      },
      {
        label: "Support & Account",
        items: [
          { to: "/tickets", label: "Support Tickets", icon: LifeBuoy },
          { to: "/notifications", label: "Notifications", icon: Bell },
          { to: "/settings", label: "Settings", icon: Settings },
        ],
      },
    ];
  }

  // Default: ORG_ADMIN
  return [
    {
      label: "Overview",
      items: [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/reports", label: "Reports & Analytics", icon: BarChart3 },
      ],
    },
    {
      label: "Billing & Revenue",
      items: [
        { to: "/subscriptions", label: "Subscriptions", icon: RefreshCw },
        { to: "/plans", label: "Plans & Pricing", icon: Package },
        { to: "/invoices", label: "Invoices", icon: FileText },
        { to: "/payments", label: "Payments", icon: CreditCard },
      ],
    },
    {
      label: "Customers & Support",
      items: [
        { to: "/customers", label: "Customers", icon: Users },
        { to: "/tickets", label: "Support Tickets", icon: LifeBuoy },
        { to: "/sla-policies", label: "SLA Policies", icon: ShieldCheck },
      ],
    },
    {
      label: "Administration",
      items: [
        { to: "/users", label: "User Management", icon: UserCog },
        { to: "/audit-logs", label: "Audit Logs", icon: Activity },
        { to: "/demo-tools", label: "Demo Tools", icon: Wrench },
        { to: "/settings", label: "Settings", icon: Settings },
      ],
    },
  ];
}

function SidebarContent({ groups, collapsed, onNavigate, orgName }) {
  return (
    <div className="flex h-full flex-col bg-white">
      <div
        className={`flex h-16 items-center border-b border-[#E2E8F0] px-4 ${
          collapsed ? "justify-center" : "justify-between"
        }`}
      >
        <Link
          to="/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-2.5 text-[#0F172A] focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-lg"
        >
          <span className="size-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Layers className="size-4" aria-hidden="true" />
          </span>
          {!collapsed && (
            <div className="leading-tight min-w-0">
              <div className="text-base font-bold tracking-tight text-[#0F172A]">SubFlow</div>
              <div className="text-[11px] font-medium text-[#64748B] truncate max-w-[140px]">
                {orgName || "B2B Billing & Support"}
              </div>
            </div>
          )}
        </Link>
      </div>

      <nav aria-label="Sidebar" className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <div className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                {group.label}
              </div>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onNavigate}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          collapsed ? "justify-center px-2" : ""
                        } ${
                          isActive
                            ? "bg-[#EFF6FF] text-[#2563EB] font-semibold border border-[#BFDBFE]/70"
                            : "text-[#475569] hover:bg-[#F8FAFC] hover:text-[#0F172A] border border-transparent"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && !collapsed && (
                            <span
                              aria-hidden="true"
                              className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r bg-[#2563EB]"
                            />
                          )}
                          <Icon
                            className={`size-4 shrink-0 ${
                              isActive ? "text-[#2563EB]" : "text-[#64748B] group-hover:text-[#0F172A]"
                            }`}
                            aria-hidden="true"
                          />
                          {!collapsed && <span className="truncate">{item.label}</span>}
                        </>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

export function Sidebar({
  role,
  orgName,
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
}) {
  const groups = getNavGroups(role);
  const mobileDialogRef = useRef(null);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;
    const handleClose = () => onCloseMobile?.();
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onCloseMobile]);

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-[#E2E8F0] bg-white transition-all duration-200 relative print:hidden ${
          collapsed ? "w-[72px]" : "w-64"
        }`}
      >
        <SidebarContent groups={groups} collapsed={collapsed} orgName={orgName} />
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="absolute -right-3 top-20 z-20 size-6 rounded-full border border-[#E2E8F0] bg-white text-[#64748B] hover:text-[#0F172A] shadow-xs flex items-center justify-center cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="size-3.5" aria-hidden="true" />
            ) : (
              <ChevronLeft className="size-3.5" aria-hidden="true" />
            )}
          </button>
        )}
      </aside>

      {/* Mobile navigation drawer using native modal dialog */}
      <dialog
        ref={mobileDialogRef}
        id="mobile-sidebar-drawer"
        closedby="any"
        aria-label="Primary navigation"
        onClick={(e) => {
          if (e.target === mobileDialogRef.current) mobileDialogRef.current.close();
        }}
        className="lg:hidden m-0 h-dvh max-h-none w-72 max-w-[82dvw] border-r border-[#E2E8F0] bg-white p-0 shadow-2xl"
      >
        <div className="relative h-full">
          <button
            type="button"
            onClick={() => mobileDialogRef.current?.close()}
            aria-label="Close navigation menu"
            autoFocus
            className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
          <SidebarContent
            groups={groups}
            collapsed={false}
            orgName={orgName}
            onNavigate={() => mobileDialogRef.current?.close()}
          />
        </div>
      </dialog>
    </>
  );
}

export default Sidebar;
