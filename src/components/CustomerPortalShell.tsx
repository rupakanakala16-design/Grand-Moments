"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  CreditCard,
  CalendarDays,
  LogOut,
  UserCircle2,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { SafeUser } from "@/lib/types";

const LINKS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/my-bookings", label: "My Bookings", icon: CalendarCheck },
  { href: "/my-payments", label: "My Payments", icon: CreditCard },
  { href: "/availability", label: "Live Calendar", icon: CalendarDays },
];

export function CustomerPortalShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<SafeUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => {});
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Top Portal Header Card */}
        <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-8 shadow-[0_18px_50px_-28px_rgba(48,37,30,0.14)] mb-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#9A7738] font-medium mb-1">
                Customer Portal
              </p>
              <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#30251E]">
                {title}
              </h1>
              <p className="text-sm text-[#7C6A5C] font-light mt-1">{subtitle}</p>
            </div>

            <div className="flex items-center gap-3">
              {user && (
                <div className="hidden sm:flex items-center gap-2.5 rounded-full bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-2 text-xs">
                  <UserCircle2 className="w-4 h-4 text-[#C6A15B]" />
                  <div>
                    <p className="font-medium text-[#30251E] leading-none">
                      {user.fullName}
                    </p>
                    <p className="text-[10px] text-[#7C6A5C] mt-0.5">{user.email}</p>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E8D8B5] bg-[#FFFDF8] px-4 py-2 text-xs font-medium text-[#5C4B3F] hover:bg-[#F7F0DF] hover:text-[#30251E] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>

          <nav className="mt-6 pt-5 border-t border-[#E8D8B5]/80 flex flex-wrap gap-2">
            {LINKS.map((link) => {
              const Icon = link.icon;
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#C6A15B] text-[#FFFFFF] shadow-sm"
                      : "bg-[#FFFDF8] text-[#5C4B3F] border border-[#E8D8B5] hover:border-[#C6A15B] hover:text-[#30251E]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {link.label}
                </Link>
              );
            })}
            {user?.role === "owner" && user.verified && (
              <Link
                href="/owner/dashboard"
                className="ml-auto inline-flex items-center gap-2 rounded-full bg-[#30251E] text-[#E8D5B0] px-4 py-2 text-xs font-medium"
              >
                Switch to Owner Portal
              </Link>
            )}
          </nav>
        </div>

        {children}
      </div>
    </div>
  );
}
