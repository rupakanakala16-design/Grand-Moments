"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  CalendarCheck,
  CalendarClock,
  Clock,
  Inbox,
  CheckCircle2,
  IndianRupee,
  AlertCircle,
  Loader2,
  ArrowRight,
  Radio,
} from "lucide-react";
import { OwnerPortalShell } from "@/components/OwnerPortalShell";
import { BookingStatusBadge, PaymentStatusBadge } from "@/components/PortalBadges";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR, formatReadableDate } from "@/lib/time-utils";
import type { BookingEnquiryRecord, EnrichedBooking } from "@/lib/types";

interface OverviewData {
  metrics: {
    totalHalls: number;
    activeHalls: number;
    totalBookings: number;
    todaysEvents: number;
    upcomingEvents: number;
    pendingEnquiries: number;
    pendingApprovals: number;
    pendingCancellations: number;
    confirmedBookings: number;
    monthlyRevenue: number;
    totalCollected: number;
    outstandingPayments: number;
  };
  todaysSchedule: EnrichedBooking[];
  upcomingSchedule: EnrichedBooking[];
  recentEnquiries: BookingEnquiryRecord[];
}

export default function OwnerDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/owner/overview", { cache: "no-store" });
      if (!res.ok) return;
      setData(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useRealtimeSync(loadOverview);

  const m = data?.metrics;

  return (
    <OwnerPortalShell
      title="Hospitality Overview"
      subtitle="Live operational snapshot across halls, bookings, enquiries, and verified collections."
      actions={
        <>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFFFFF] border border-[#E8D8B5] px-3 py-1.5 text-[11px] text-[#7A5C27]">
            <Radio className="w-3 h-3 text-[#1F7A53]" />
            Realtime Connected
          </span>
          <Link
            href="/owner/calendar"
            className="btn-gold rounded-full px-5 py-2 text-xs font-medium inline-flex items-center gap-1.5"
          >
            Open Owner Calendar
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </>
      }
    >
      {loading || !m ? (
        <div className="flex justify-center py-24">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : (
        <div className="space-y-8">
          {/* 8 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[
              { label: "Total Function Halls", value: m.totalHalls, sub: `${m.activeHalls} active`, icon: Building2 },
              { label: "Total Bookings", value: m.totalBookings, sub: `${m.pendingApprovals} awaiting review`, icon: CalendarCheck },
              { label: "Today's Events", value: m.todaysEvents, sub: "Scheduled today", icon: Clock },
              { label: "Upcoming Events", value: m.upcomingEvents, sub: "Future active dates", icon: CalendarClock },
              { label: "Pending Enquiries", value: m.pendingEnquiries, sub: "From public contact form", icon: Inbox },
              { label: "Confirmed Bookings", value: m.confirmedBookings, sub: `${m.pendingCancellations} cancellation requests`, icon: CheckCircle2 },
              { label: "Monthly Revenue", value: formatINR(m.monthlyRevenue), sub: `Total collected: ${formatINR(m.totalCollected)}`, icon: IndianRupee },
              { label: "Outstanding Payments", value: formatINR(m.outstandingPayments), sub: "Across active events", icon: AlertCircle },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-[1.5rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 shadow-[0_12px_36px_-24px_rgba(48,37,30,0.16)]"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span className="w-10 h-10 rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] flex items-center justify-center text-[#C6A15B]">
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <p className="text-[10.5px] uppercase tracking-[0.2em] text-[#9A7738] font-medium">
                    {kpi.label}
                  </p>
                  <p className="font-serif text-3xl text-[#30251E] font-medium mt-1">
                    {kpi.value}
                  </p>
                  <p className="text-[11px] text-[#7C6A5C] mt-1">{kpi.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Today's Events + Recent Enquiries */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-7">
            <div className="xl:col-span-7 rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-7 shadow-[0_16px_44px_-26px_rgba(48,37,30,0.14)]">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-serif text-2xl text-[#30251E]">
                    Today&apos;s Events
                  </h2>
                  <p className="text-xs text-[#7C6A5C]">
                    Chronological schedule for today
                  </p>
                </div>
                <Link
                  href="/owner/calendar?view=daily"
                  className="text-xs font-medium text-[#7A5C27] hover:underline"
                >
                  Full Daily View →
                </Link>
              </div>

              {data.todaysSchedule.length === 0 ? (
                <div className="rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5]/80 p-8 text-center text-sm text-[#7C6A5C]">
                  No events scheduled for today.
                </div>
              ) : (
                <div className="space-y-3">
                  {data.todaysSchedule.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <BookingStatusBadge status={ev.status} />
                          <PaymentStatusBadge status={ev.paymentStatus} />
                        </div>
                        <p className="font-serif text-lg text-[#30251E]">
                          {ev.eventName}
                        </p>
                        <p className="text-xs text-[#5C4B3F]">
                          {ev.hallName} · {ev.slotLabel} · {ev.customerName} ({ev.customerPhone})
                        </p>
                      </div>
                      <div className="text-left sm:text-right shrink-0">
                        <p className="font-serif text-lg font-semibold text-[#30251E]">
                          {formatINR(ev.totalAmount)}
                        </p>
                        <p className="text-[11px] text-[#7A5C27]">
                          Due: {formatINR(ev.pendingAmount)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Upcoming Preview */}
              <div className="mt-7 pt-6 border-t border-[#E8D8B5]/80">
                <h3 className="font-serif text-xl text-[#30251E] mb-4">
                  Upcoming Confirmed &amp; Pending
                </h3>
                <div className="divide-y divide-[#E8D8B5]/60">
                  {data.upcomingSchedule.map((ev) => (
                    <div
                      key={ev.id}
                      className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#30251E]">{ev.eventName}</p>
                        <p className="text-xs text-[#7C6A5C]">
                          {formatReadableDate(ev.eventDate)} · {ev.hallName} · {ev.slotLabel}
                        </p>
                      </div>
                      <BookingStatusBadge status={ev.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="xl:col-span-5 rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-7 shadow-[0_16px_44px_-26px_rgba(48,37,30,0.14)]">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="font-serif text-2xl text-[#30251E]">
                    Recent Enquiries
                  </h2>
                  <p className="text-xs text-[#7C6A5C]">
                    Latest submissions from the public website
                  </p>
                </div>
                <Link
                  href="/owner/bookings"
                  className="text-xs font-medium text-[#7A5C27] hover:underline"
                >
                  Manage →
                </Link>
              </div>

              <div className="space-y-3">
                {data.recentEnquiries.length === 0 ? (
                  <p className="text-sm text-[#7C6A5C] py-8 text-center">
                    No enquiries yet.
                  </p>
                ) : (
                  data.recentEnquiries.map((enq) => (
                    <div
                      key={enq.id}
                      className="rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5] p-4"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-mono text-[10.5px] text-[#9A7738]">
                          {enq.enquiryRef}
                        </span>
                        <span className="rounded-full bg-[#F7F0DF] px-2.5 py-0.5 text-[10px] font-medium text-[#7A5C27]">
                          {enq.status}
                        </span>
                      </div>
                      <p className="font-medium text-sm text-[#30251E]">
                        {enq.customerName}
                      </p>
                      <p className="text-xs text-[#5C4B3F]">
                        {enq.eventType} · {enq.guestCount} guests · {enq.eventDate}
                      </p>
                      <p className="text-[11px] text-[#7C6A5C] mt-1 line-clamp-2">
                        {enq.phone} · {enq.email}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </OwnerPortalShell>
  );
}
