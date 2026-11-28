import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Check,
  CreditCard,
  FileText,
  LifeBuoy,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { SiteFooter, SiteNavbar } from "../../components/layout/SiteChrome";
import { Button } from "../../components/ui";

const FEATURES = [
  {
    icon: RefreshCw,
    title: "Subscription Lifecycle",
    desc: "Manage plans, trials, mid-cycle proration previews, pauses, and cancellations effortlessly.",
  },
  {
    icon: FileText,
    title: "Automated Invoicing",
    desc: "Generate itemized B2B invoices with tax calculations, printable PDFs, and clear due tracking.",
  },
  {
    icon: CreditCard,
    title: "Smart Payment Recovery",
    desc: "Automatic gateway retries, failure diagnostics, and full or partial refund workflows.",
  },
  {
    icon: LifeBuoy,
    title: "Integrated Support Desk",
    desc: "Ticketing with live SLA countdowns and inline customer billing context sidebars.",
  },
  {
    icon: BarChart3,
    title: "Revenue Analytics",
    desc: "Monitor MRR, ARR, net retention, churn rates, and plan mix with CSV export.",
  },
  {
    icon: ShieldCheck,
    title: "Role-Based Security",
    desc: "Dedicated workspaces for Super Admins, Org Admins, Support Agents, and Customers.",
  },
];

const PLANS = [
  {
    name: "Starter",
    price: "$49",
    period: "/mo",
    desc: "For early-stage teams launching recurring billing and support.",
    features: ["Up to 500 subscribers", "Automated invoicing", "24h SLA support", "CSV reports"],
  },
  {
    name: "Growth",
    price: "$149",
    period: "/mo",
    popular: true,
    desc: "For scaling SaaS businesses needing dunning retries & SLA routing.",
    features: ["Up to 5,000 subscribers", "Proration & plan switching", "4h SLA guarantees", "Team role controls"],
  },
  {
    name: "Enterprise",
    price: "$499",
    period: "/mo",
    desc: "For multi-team organizations requiring audit logs and custom SLAs.",
    features: ["Unlimited subscribers", "Dedicated escalation rules", "Full audit trail", "Priority webhooks"],
  },
];

const FAQS = [
  ["Can I preview the dashboard without setting up a backend?", "Yes. Click 'Launch Interactive Demo' to explore every dashboard, table, modal, and workflow immediately with realistic B2B mock data."],
  ["How does mid-cycle plan proration work?", "When a customer upgrades or downgrades, unused days on their current cycle are credited automatically against the new plan."],
  ["Can support agents view customer billing context?", "Yes. Every ticket detail view includes a live Billing Context sidebar showing the customer's active plan, invoices, and failed payment alerts."],
];

export default function Home() {
  const { user, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(0);

  const launchDemo = () => {
    enterDemoMode("org_admin");
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <SiteNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="border-b border-[#E2E8F0] bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1 text-xs font-semibold text-[#2563EB]">
                Subscription Billing &amp; Support Platform
              </span>
              <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#0F172A] leading-[1.15]">
                Revenue operations and customer support, unified.
              </h1>
              <p className="text-base sm:text-lg text-[#64748B] max-w-xl leading-relaxed">
                Run subscriptions, automated invoicing, payment recovery, and SLA-backed support tickets from a single clean B2B dashboard.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Button size="lg" onClick={launchDemo} leftIcon={<Sparkles className="size-4" />}>
                  Launch Interactive Demo
                </Button>
                <Link to={user ? "/dashboard" : "/login"}>
                  <Button variant="secondary" size="lg" rightIcon={<ArrowRight className="size-4" />}>
                    {user ? "Go to Dashboard" : "Sign in"}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Clean Dashboard Preview Card */}
            <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 sm:p-6 shadow-sm">
              <div className="rounded-xl border border-[#E2E8F0] bg-white p-5 space-y-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-medium text-[#64748B] uppercase tracking-wider">
                      Monthly Recurring Revenue
                    </div>
                    <div className="text-3xl font-bold text-[#0F172A] tabular-nums mt-1">$48,250.00</div>
                  </div>
                  <span className="rounded-full bg-[#DCFCE7] border border-[#BBF7D0] px-2.5 py-1 text-xs font-semibold text-[#15803D]">
                    +12.4% MoM
                  </span>
                </div>
                <div className="flex items-end gap-2.5 h-28 pt-2">
                  {[42, 56, 51, 68, 76, 88, 96].map((h, idx) => (
                    <div
                      key={idx}
                      style={{ height: `${h}%` }}
                      className="flex-1 rounded-t-md bg-[#2563EB]/85"
                    />
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-3 pt-3 border-t border-[#E2E8F0] text-center">
                  <div>
                    <div className="text-lg font-bold text-[#0F172A] tabular-nums">134</div>
                    <div className="text-xs text-[#64748B]">Active Subs</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#16A34A] tabular-nums">96.4%</div>
                    <div className="text-xs text-[#64748B]">SLA Met</div>
                  </div>
                  <div>
                    <div className="text-lg font-bold text-[#D97706] tabular-nums">1.5%</div>
                    <div className="text-xs text-[#64748B]">Churn</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="max-w-2xl mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              Built for modern B2B SaaS operations
            </h2>
            <p className="text-sm sm:text-base text-[#64748B] mt-2">
              Every module shares a consistent data model so finance and support teams never lose context.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rounded-xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
                  <div className="size-10 rounded-lg border border-[#DBEAFE] bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mb-4">
                    <Icon className="size-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-base font-semibold text-[#0F172A]">{f.title}</h3>
                  <p className="text-sm text-[#64748B] mt-1.5 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-y border-[#E2E8F0] bg-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-12">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
                Transparent pricing at every stage
              </h2>
              <p className="text-sm text-[#64748B] mt-2">Start free in demo mode or create an organization workspace in seconds.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {PLANS.map((p) => (
                <div
                  key={p.name}
                  className={`rounded-xl border bg-white p-6 flex flex-col justify-between ${
                    p.popular ? "border-[#2563EB] ring-1 ring-[#2563EB]/20 shadow-sm" : "border-[#E2E8F0]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-bold text-[#0F172A]">{p.name}</h3>
                      {p.popular && (
                        <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-semibold text-[#2563EB]">
                          Most Popular
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] mt-2">{p.desc}</p>
                    <div className="mt-5 flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-[#0F172A] tabular-nums">{p.price}</span>
                      <span className="text-xs text-[#64748B]">{p.period}</span>
                    </div>
                    <ul className="mt-5 space-y-2.5 border-t border-[#E2E8F0] pt-4">
                      {p.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-xs text-[#0F172A]">
                          <Check className="size-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6">
                    <Button
                      variant={p.popular ? "primary" : "secondary"}
                      className="w-full"
                      onClick={launchDemo}
                    >
                      Try {p.name} in Demo
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <h2 className="text-2xl font-bold text-center text-[#0F172A] mb-8">Frequently asked questions</h2>
          <div className="space-y-3">
            {FAQS.map(([q, a], idx) => (
              <div key={q} className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                <button
                  type="button"
                  aria-expanded={openFaq === idx}
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  className="w-full px-5 py-4 text-left text-sm font-semibold text-[#0F172A] flex items-center justify-between cursor-pointer hover:bg-[#F8FAFC]"
                >
                  <span>{q}</span>
                  <span className="text-[#64748B] text-base">{openFaq === idx ? "−" : "+"}</span>
                </button>
                {openFaq === idx && (
                  <div className="px-5 pb-4 text-sm text-[#64748B] border-t border-[#F1F5F9] pt-3">{a}</div>
                )}
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
