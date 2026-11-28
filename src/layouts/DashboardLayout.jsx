import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { orgApi } from "../api";
import { useAuth } from "../context/AuthContext";
import { ROLE } from "../constants/enums";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

export default function DashboardLayout() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const org = useQuery({
    queryKey: ["org-me"],
    queryFn: orgApi.me,
    enabled: user?.role !== ROLE.SUPER_ADMIN,
  });

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-[#0F172A]">
      <a
        href="#main-content"
        className="visually-hidden focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#2563EB] focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Sidebar
        role={user?.role}
        orgName={org.data?.name}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((v) => !v)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Navbar
          mobileOpen={mobileOpen}
          onOpenMobileSidebar={() => setMobileOpen(true)}
        />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 min-w-0 focus:outline-none"
        >
          <Outlet />
        </main>

        <footer className="border-t border-[#E2E8F0] bg-white px-4 sm:px-6 lg:px-8 py-4 text-xs text-[#64748B] flex flex-wrap items-center justify-between gap-2 print:hidden">
          <span>© {new Date().getFullYear()} SubFlow Inc. All rights reserved.</span>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-[#0F172A] transition-colors">
              Home
            </Link>
            <Link to="/plans" className="hover:text-[#0F172A] transition-colors">
              Plans &amp; Pricing
            </Link>
            <Link to="/settings" className="hover:text-[#0F172A] transition-colors">
              Settings
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
