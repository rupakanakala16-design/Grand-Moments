"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCircle2, Save } from "lucide-react";
import { OwnerPortalShell } from "@/components/OwnerPortalShell";
import type { OwnerSettingsRecord } from "@/lib/types";

export default function OwnerSettingsPage() {
  const [settings, setSettings] = useState<OwnerSettingsRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/owner/settings", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setSettings(d.settings ?? null))
      .catch(() => {});
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSavedMsg(null);
    const res = await fetch("/api/owner/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSaving(false);
    if (res.ok) {
      setSavedMsg("Settings saved and synced live.");
    }
  }

  return (
    <OwnerPortalShell
      title="Venue & Policy Settings"
      subtitle="Configure hold durations, default advance percentages, tax rates, and cancellation refund rules."
    >
      {!settings ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-6 h-6 text-[#C6A15B] animate-spin" />
        </div>
      ) : (
        <form onSubmit={handleSave} className="max-w-3xl space-y-6">
          {savedMsg && (
            <div className="rounded-2xl bg-[#E8F1EC] border border-[#BBD6C7] p-4 text-sm text-[#285E45] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {savedMsg}
            </div>
          )}

          <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#30251E]">
              Reservation Controls
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#30251E] mb-1">
                  Hold Duration (mins)
                </label>
                <input
                  type="number"
                  min={5}
                  max={120}
                  value={settings.holdDurationMinutes}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      holdDurationMinutes: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#30251E] mb-1">
                  Default Advance (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={settings.defaultAdvancePercentage}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      defaultAdvancePercentage: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#30251E] mb-1">
                  Tax Rate (%)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={settings.taxRatePercent}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      taxRatePercent: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#30251E] mb-1">
                  Business Name
                </label>
                <input
                  value={settings.businessName}
                  onChange={(e) =>
                    setSettings({ ...settings, businessName: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#30251E] mb-1">
                  Contact Phone
                </label>
                <input
                  value={settings.contactPhone}
                  onChange={(e) =>
                    setSettings({ ...settings, contactPhone: e.target.value })
                  }
                  className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-3 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl text-[#30251E]">
              Cancellation Refund Policy Tiers
            </h2>
            <div className="space-y-3">
              {settings.cancellationPolicy.map((tier, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] p-3.5"
                >
                  <input
                    value={tier.label}
                    onChange={(e) => {
                      const next = [...settings.cancellationPolicy];
                      next[idx] = { ...tier, label: e.target.value };
                      setSettings({ ...settings, cancellationPolicy: next });
                    }}
                    className="sm:col-span-2 rounded-lg bg-[#FFFFFF] border border-[#E8D8B5] px-3 py-2 text-xs"
                  />
                  <div className="flex items-center gap-2 text-xs">
                    <span>Refund %</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={tier.refundPercent}
                      onChange={(e) => {
                        const next = [...settings.cancellationPolicy];
                        next[idx] = {
                          ...tier,
                          refundPercent: Number(e.target.value),
                        };
                        setSettings({ ...settings, cancellationPolicy: next });
                      }}
                      className="w-20 rounded-lg bg-[#FFFFFF] border border-[#E8D8B5] px-2.5 py-2 text-right"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="btn-gold rounded-full px-8 py-3.5 text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Settings
          </button>
        </form>
      )}
    </OwnerPortalShell>
  );
}
