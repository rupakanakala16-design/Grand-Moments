"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  CalendarDays,
  CalendarCheck,
  Users,
  CreditCard,
  RotateCcw,
  Building2,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Radio,
  ExternalLink,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import type { SafeUser } from "@/lib/types";

const OWNER_NAV = [
  { href: "/owner/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/owner/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/owner/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/owner/customers", label: "Customers", icon: Users },
  { href: "/owner/payments", label: "Payments", icon: CreditCard },
  { href: "/owner/cancellations", label: "Cancellations", icon: RotateCcw },
  { href: "/owner/halls", label: "Function Halls", icon: Building2 },
  { href: "/owner/reports", label: "Reports", icon: BarChart3 },
  { href: "/owner/settings", label: "Settings", icon: Settings },
];

export function OwnerPortalShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpenPath, setSidebarOpenPath] = useState<string | null>(null);
  const sidebarOpen = sidebarOpenPath === pathname;
  const setSidebarOpen = (open: boolean) =>
    setSidebarOpenPath(open ? pathname : null);
  const [user, setUser] = useState<SafeUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => {});
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/owner/login");
    router.refresh();
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#FFFFFF] border-r border-[#E8D8B5]">
      <div className="px-6 py-6 border-b border-[#E8D8B5]/80">
        <BrandLogo variant="dark" size="sm" />
        <p className="mt-3 text-[10px] uppercase tracking-[0.26em] text-[#9A7738] font-medium flex items-center gap-1.5">
          <Radio className="w-2.5 h-2.5 text-[#1F7A53]" />
          Owner Management Suite
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-5 space-y-1">
        {OWNER_NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-medium transition-colors ${
                active
                  ? "bg-[#C6A15B] text-[#FFFFFF] shadow-[0_8px_20px_-10px_rgba(198,161,91,0.8)]"
                  : "text-[#5C4B3F] hover:bg-[#FFFDF8] hover:text-[#30251E]"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? "text-[#FFFFFF]" : "text-[#C6A15B]"
                }`}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#E8D8B5]/80 space-y-2 bg-[#FFFDF8]">
        <Link
          href="/availability"
          target="_blank"
          className="flex items-center justify-between rounded-xl border border-[#E8D8B5] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#5C4B3F] hover:border-[#C6A15B] hover:text-[#30251E]"
        >
          <span>Customer Live Calendar</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#C6A15B]" />
        </Link>
        {user && (
          <div className="px-2 py-1">
            <p className="text-xs font-medium text-[#30251E] truncate">
              {user.fullName}
            </p>
            <p className="text-[10.5px] text-[#7C6A5C] truncate">{user.email}</p>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-[#E5C1CE] bg-[#F4DCE5]/35 px-3.5 py-2 text-xs font-medium text-[#6E3E50] hover:bg-[#F4DCE5]/65 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-[#1D1510]/55 backdrop-blur-sm"
          onClick={() => setSidebarOpen(false)}
        >
          <div
            className="w-72 h-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full border border-[#E8D8B5] bg-[#FFFFFF] flex items-center justify-center text-[#30251E]"
              aria-label="Close sidebar"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 min-w-0">
        <header className="sticky top-0 z-20 bg-[#FAF7F2]/92 backdrop-blur-md border-b border-[#E8D8B5]/80 px-5 sm:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden w-10 h-10 rounded-xl border border-[#E8D8B5] bg-[#FFFFFF] flex items-center justify-center text-[#30251E]"
                aria-label="Open owner menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div>
                <h1 className="font-serif text-2xl sm:text-3xl font-medium text-[#30251E] leading-tight">
                  {title}
                </h1>
                <p className="text-xs text-[#7C6A5C] font-light mt-0.5">
                  {subtitle}
                </p>
              </div>
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </header>

        <main className="p-5 sm:p-8 max-w-[1440px] mx-auto">{children}</main>
      </div>
    </div>
  );
}
