import { Building2, CheckCircle2, LifeBuoy, RefreshCw } from "lucide-react";
import { SiteFooter, SiteNavbar } from "./SiteChrome";

const HIGHLIGHTS = [
  {
    icon: RefreshCw,
    title: "Automated Dunning & Retries",
    text: "Recover failed recurring payments automatically with configurable retry schedules.",
  },
  {
    icon: CheckCircle2,
    title: "Accurate Mid-Cycle Proration",
    text: "Preview exact credits and charges before switching customer plans mid-cycle.",
  },
  {
    icon: LifeBuoy,
    title: "SLA-Driven Support Desk",
    text: "Live countdown timers with full customer subscription and invoice context inline.",
  },
  {
    icon: Building2,
    title: "Multi-Tenant Isolation",
    text: "Scoped workspaces for organizations, support agents, and self-serve customers.",
  },
];

export default function AuthShell({ title, subtitle, children, shake }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <SiteNavbar />
      <main className="flex-1 grid lg:grid-cols-2 max-w-7xl w-full mx-auto">
        <section className="hidden lg:flex flex-col justify-center px-12 py-12 border-r border-[#E2E8F0] bg-white">
          <div className="max-w-md space-y-6">
            <span className="inline-flex items-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
              B2B Billing &amp; Support Platform
            </span>
            <h2 className="text-3xl font-bold tracking-tight text-[#0F172A]">
              Manage recurring revenue and customer support in one clean workspace.
            </h2>
            <ul className="space-y-4 pt-2">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="size-9 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] flex items-center justify-center shrink-0">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-[#0F172A]">{item.title}</div>
                      <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">{item.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="flex items-center justify-center p-4 sm:p-8">
          <div
            className={`w-full max-w-md rounded-xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm ${
              shake ? "animate-shake" : ""
            }`}
          >
            <h1 className="text-2xl font-bold tracking-tight text-[#0F172A]">{title}</h1>
            {subtitle && <p className="text-sm text-[#64748B] mt-1 mb-6">{subtitle}</p>}
            {children}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
