import { useState } from "react";
import { Link } from "react-router-dom";
import { Layers, Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { Button } from "../ui";

const LINKS = [
  ["features", "Features"],
  ["pricing", "Pricing"],
  ["faq", "FAQ"],
];

export function SiteNavbar() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2.5 text-[#0F172A]">
            <span className="size-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <Layers className="size-4" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight">SubFlow</span>
          </Link>
        </div>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-6 text-sm font-medium text-[#64748B]">
          <Link to="/" className="hover:text-[#0F172A] transition-colors">
            Home
          </Link>
          {LINKS.map(([id, label]) => (
            <a key={id} href={`/#${id}`} className="hover:text-[#0F172A] transition-colors">
              {label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <Link to="/dashboard">
              <Button size="sm">Open Dashboard</Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden sm:inline-flex">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get started</Button>
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center size-9 rounded-lg border border-[#E2E8F0] text-[#0F172A] cursor-pointer"
          >
            {mobileOpen ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-3 space-y-2">
          <Link to="/" onClick={() => setMobileOpen(false)} className="block py-1.5 text-sm font-medium text-[#0F172A]">
            Home
          </Link>
          {LINKS.map(([id, label]) => (
            <a
              key={id}
              href={`/#${id}`}
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-sm font-medium text-[#64748B]"
            >
              {label}
            </a>
          ))}
          <div className="pt-2 border-t border-[#E2E8F0] flex gap-2">
            <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1">
              <Button variant="secondary" size="sm" className="w-full">
                Sign in
              </Button>
            </Link>
            <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
              <Button size="sm" className="w-full">
                Get started
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[#E2E8F0] bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <Link to="/" className="inline-flex items-center gap-2 text-[#0F172A] font-bold text-base">
            <span className="size-7 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
              <Layers className="size-3.5" aria-hidden="true" />
            </span>
            SubFlow
          </Link>
          <p className="mt-2.5 text-xs text-[#64748B] leading-relaxed">
            B2B subscription billing, invoicing, customer management, and SLA support ticketing unified in one workspace.
          </p>
        </div>
        <div className="flex flex-col gap-2 text-xs text-[#64748B]">
          <div className="font-semibold text-[#0F172A] uppercase tracking-wider mb-1">Product</div>
          <Link className="hover:text-[#0F172A]" to="/">Home</Link>
          <a className="hover:text-[#0F172A]" href="/#features">Features</a>
          <a className="hover:text-[#0F172A]" href="/#pricing">Pricing</a>
        </div>
        <div className="flex flex-col gap-2 text-xs text-[#64748B]">
          <div className="font-semibold text-[#0F172A] uppercase tracking-wider mb-1">Account</div>
          <Link className="hover:text-[#0F172A]" to="/login">Sign in</Link>
          <Link className="hover:text-[#0F172A]" to="/register">Create account</Link>
          <a className="hover:text-[#0F172A]" href="/#faq">FAQ</a>
        </div>
        <div className="flex flex-col gap-2 text-xs text-[#64748B]">
          <div className="font-semibold text-[#0F172A] uppercase tracking-wider mb-1">Platform</div>
          <span>React · Tailwind CSS · Lucide</span>
          <span>FastAPI · SQLAlchemy · PostgreSQL</span>
        </div>
      </div>
      <div className="border-t border-[#E2E8F0] py-4 text-center text-xs text-[#64748B]">
        © {new Date().getFullYear()} SubFlow Inc. All rights reserved.
      </div>
    </footer>
  );
}
