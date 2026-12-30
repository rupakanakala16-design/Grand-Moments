"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Clock, CheckCircle2, Trash2 } from "lucide-react";
import { OwnerPortalShell } from "@/components/OwnerPortalShell";
import { useRealtimeSync } from "@/hooks/useRealtimeSync";
import { formatINR, formatRange, hhmmToMinutes, minutesToHHMM } from "@/lib/time-utils";
import type { FunctionHallRecord, TimeSlotRecord } from "@/lib/types";

export default function OwnerHallsPage() {
  const [halls, setHalls] = useState<FunctionHallRecord[]>([]);
  const [slots, setSlots] = useState<TimeSlotRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [showAddHall, setShowAddHall] = useState(false);

  const [newHall, setNewHall] = useState({
    name: "",
    shortTag: "Boutique Hall",
    capacity: "400",
    startingPrice: "45000",
    shortDescription: "",
    primaryImage: "/images/crystal-banquet-hall.jpg",
  });

  const [newSlot, setNewSlot] = useState({
    name: "",
    startHHMM: "09:00",
    endHHMM: "12:00",
    priceMultiplier: "0.4",
  });

  const loadData = useCallback(async () => {
    try {
      const [hRes, sRes] = await Promise.all([
        fetch("/api/owner/halls", { cache: "no-store" }),
        fetch("/api/owner/slots", { cache: "no-store" }),
      ]);
      if (hRes.ok) {
        const hd = await hRes.json();
        setHalls(hd.halls || []);
      }
      if (sRes.ok) {
        const sd = await sRes.json();
        setSlots(sd.slots || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useRealtimeSync(loadData, ["hall_changed", "slot_changed"]);

  async function toggleHall(hall: FunctionHallRecord) {
    await fetch("/api/owner/halls", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: hall.id, isActive: !hall.isActive }),
    });
    setFeedback(`${hall.name} is now ${!hall.isActive ? "enabled" : "disabled"}.`);
    loadData();
  }

  async function quickUpdatePrice(hall: FunctionHallRecord, price: string) {
    const num = Number(price);
    if (Number.isNaN(num) || num < 0) return;
    await fetch("/api/owner/halls", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: hall.id, startingPrice: num }),
    });
    setFeedback(`Updated base tariff for ${hall.name}.`);
    loadData();
  }

  async function handleAddHall(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/owner/halls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newHall,
        capacity: Number(newHall.capacity),
        startingPrice: Number(newHall.startingPrice),
      }),
    });
    if (res.ok) {
      setShowAddHall(false);
      setNewHall({
        name: "",
        shortTag: "Boutique Hall",
        capacity: "400",
        startingPrice: "45000",
        shortDescription: "",
        primaryImage: "/images/crystal-banquet-hall.jpg",
      });
      setFeedback("New function hall added and live across calendars.");
      loadData();
    }
  }

  async function handleAddSlot(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/owner/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newSlot.name,
        startMinute: hhmmToMinutes(newSlot.startHHMM),
        endMinute: hhmmToMinutes(newSlot.endHHMM),
        priceMultiplier: Number(newSlot.priceMultiplier),
      }),
    });
    if (res.ok) {
      setNewSlot({ name: "", startHHMM: "09:00", endHHMM: "12:00", priceMultiplier: "0.4" });
      setFeedback("New booking session added & synced to Customer Calendar.");
      loadData();
    }
  }

  async function toggleSlot(slot: TimeSlotRecord) {
    await fetch("/api/owner/slots", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: slot.id, isActive: !slot.isActive }),
    });
    loadData();
  }

  async function deleteSlot(id: string) {
    await fetch(`/api/owner/slots?id=${id}`, { method: "DELETE" });
    setFeedback("Session removed.");
    loadData();
  }

  return (
    <OwnerPortalShell
      title="Function Halls & Booking Sessions"
      subtitle="Manage venues, capacities, pricing, images, and configurable booking durations."
      actions={
        <button
          type="button"
          onClick={() => setShowAddHall(true)}
          className="btn-gold rounded-full px-5 py-2 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Function Hall
        </button>
      }
    >
      {feedback && (
        <div className="mb-5 rounded-2xl bg-[#E8F1EC] border border-[#BBD6C7] p-4 text-sm text-[#285E45] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {feedback}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : (
        <div className="space-y-10">
          {/* Halls Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {halls.map((h) => (
              <div
                key={h.id}
                className={`rounded-[1.75rem] bg-[#FFFFFF] border overflow-hidden shadow-[0_14px_38px_-24px_rgba(48,37,30,0.18)] ${
                  h.isActive ? "border-[#E8D8B5]" : "border-[#D5D5D5] opacity-75"
                }`}
              >
                <div className="relative aspect-[16/9] bg-[#EFE8DC]">
                  <Image
                    src={h.primaryImage}
                    alt={h.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                  <span
                    className={`absolute top-3 right-3 rounded-full px-3 py-1 text-[10px] font-medium ${
                      h.isActive
                        ? "bg-[#C6A15B] text-[#FFFFFF]"
                        : "bg-[#ECECEC] text-[#666]"
                    }`}
                  >
                    {h.isActive ? "Active" : "Disabled"}
                  </span>
                </div>
                <div className="p-5 space-y-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#9A7738]">
                      {h.shortTag} · {h.capacity} Guests
                    </p>
                    <h3 className="font-serif text-xl text-[#30251E]">{h.name}</h3>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#7C6A5C]">Base Tariff:</span>
                    <input
                      type="number"
                      defaultValue={h.startingPrice}
                      onBlur={(e) => {
                        if (Number(e.target.value) !== h.startingPrice) {
                          quickUpdatePrice(h, e.target.value);
                        }
                      }}
                      className="w-28 rounded-lg bg-[#FFFDF8] border border-[#E8D8B5] px-2.5 py-1 text-right font-serif text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleHall(h)}
                    className="w-full rounded-full border border-[#E8D8B5] bg-[#FFFDF8] py-2 text-xs font-medium text-[#5C4B3F] hover:bg-[#F7F0DF] cursor-pointer"
                  >
                    {h.isActive ? "Disable Hall" : "Enable Hall"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Configurable Booking Sessions */}
          <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-8 shadow-[0_16px_44px_-26px_rgba(48,37,30,0.14)]">
            <div className="mb-6">
              <p className="text-[10.5px] uppercase tracking-[0.26em] text-[#9A7738] font-medium">
                Configurable Schedule Engine
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl text-[#30251E]">
                Booking Durations &amp; Time Slots
              </h2>
              <p className="text-xs text-[#7C6A5C] mt-1">
                Changes here update the Customer Availability Calendar immediately. Overlapping sessions automatically block one another.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5 mb-7">
              {slots.map((s) => (
                <div
                  key={s.id}
                  className="rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5] p-4 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-serif text-lg text-[#30251E]">{s.name}</p>
                    <p className="text-xs text-[#9A7738] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRange(s.startMinute, s.endMinute)} ({s.durationLabel})
                    </p>
                    <p className="text-[11px] text-[#7C6A5C] mt-0.5">
                      Multiplier: {s.priceMultiplier}× ({minutesToHHMM(s.startMinute)}–{minutesToHHMM(s.endMinute)})
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleSlot(s)}
                      className={`rounded-full px-3 py-1 text-[10px] font-medium cursor-pointer ${
                        s.isActive
                          ? "bg-[#C6A15B] text-[#FFFFFF]"
                          : "bg-[#ECECEC] text-[#666]"
                      }`}
                    >
                      {s.isActive ? "Active" : "Off"}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteSlot(s.id)}
                      className="text-[#8A4E48] hover:underline text-[10px] inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddSlot}
              className="rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
            >
              <div>
                <label className="block text-[11px] text-[#7C6A5C] mb-1">Session Name</label>
                <input
                  required
                  placeholder="e.g., Sunset Slot"
                  value={newSlot.name}
                  onChange={(e) => setNewSlot({ ...newSlot, name: e.target.value })}
                  className="w-full rounded-xl bg-[#FFFFFF] border border-[#E8D8B5] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#7C6A5C] mb-1">Start Time</label>
                <input
                  type="time"
                  required
                  value={newSlot.startHHMM}
                  onChange={(e) => setNewSlot({ ...newSlot, startHHMM: e.target.value })}
                  className="w-full rounded-xl bg-[#FFFFFF] border border-[#E8D8B5] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#7C6A5C] mb-1">End Time</label>
                <input
                  type="time"
                  required
                  value={newSlot.endHHMM}
                  onChange={(e) => setNewSlot({ ...newSlot, endHHMM: e.target.value })}
                  className="w-full rounded-xl bg-[#FFFFFF] border border-[#E8D8B5] px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#7C6A5C] mb-1">Price Multiplier</label>
                <input
                  type="number"
                  step="0.05"
                  min="0.1"
                  max="3"
                  value={newSlot.priceMultiplier}
                  onChange={(e) => setNewSlot({ ...newSlot, priceMultiplier: e.target.value })}
                  className="w-full rounded-xl bg-[#FFFFFF] border border-[#E8D8B5] px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                className="btn-gold rounded-full py-2.5 px-4 text-xs font-medium cursor-pointer"
              >
                Add Session
              </button>
            </form>
          </div>
        </div>
      )}

      {showAddHall && (
        <div
          className="fixed inset-0 z-50 bg-[#1D1510]/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddHall(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleAddHall}
            className="w-full max-w-md rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-7 shadow-2xl space-y-3.5"
          >
            <h3 className="font-serif text-2xl text-[#30251E]">Add New Function Hall</h3>
            <input
              required
              placeholder="Hall Name"
              value={newHall.name}
              onChange={(e) => setNewHall({ ...newHall, name: e.target.value })}
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                placeholder="Capacity"
                value={newHall.capacity}
                onChange={(e) => setNewHall({ ...newHall, capacity: e.target.value })}
                className="rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
              />
              <input
                type="number"
                required
                placeholder="Starting Tariff"
                value={newHall.startingPrice}
                onChange={(e) => setNewHall({ ...newHall, startingPrice: e.target.value })}
                className="rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
              />
            </div>
            <select
              value={newHall.primaryImage}
              onChange={(e) => setNewHall({ ...newHall, primaryImage: e.target.value })}
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
            >
              <option value="/images/crystal-banquet-hall.jpg">Crystal Banquet Photo</option>
              <option value="/images/grand-palace-hall.jpg">Grand Palace Photo</option>
              <option value="/images/pearl-mini-hall.jpg">Pearl Mini Photo</option>
              <option value="/images/royal-garden-venue.jpg">Royal Garden Photo</option>
              <option value="/images/emerald-convention-hall.jpg">Emerald Convention Photo</option>
            </select>
            <textarea
              required
              rows={2}
              placeholder="Short description..."
              value={newHall.shortDescription}
              onChange={(e) => setNewHall({ ...newHall, shortDescription: e.target.value })}
              className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2 text-sm resize-none"
            />
            <p className="text-[11px] text-[#7C6A5C]">
              Default price preview: {formatINR(Number(newHall.startingPrice || 0))}
            </p>
            <div className="flex gap-2">
              <button type="submit" className="btn-gold flex-1 rounded-full py-2.5 text-xs font-medium cursor-pointer">
                Create Hall
              </button>
              <button type="button" onClick={() => setShowAddHall(false)} className="rounded-full border border-[#E8D8B5] px-5 py-2.5 text-xs cursor-pointer">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </OwnerPortalShell>
  );
}
