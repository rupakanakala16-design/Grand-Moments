"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  ShieldCheck,
  UserCircle2,
  KeyRound,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";

interface AuthFormProps {
  mode: "login" | "register" | "owner-login";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const authErrorParam = searchParams.get("error");

  const isOwner = mode === "owner-login";
  const isRegister = mode === "register";

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState(
    isOwner ? "owner@grandmoments.example" : ""
  );
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    authErrorParam === "unauthorized"
      ? "Verified owner access is required to view the Owner Portal."
      : null
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? { fullName, phone, email, password }
        : { email, password, portal: isOwner ? "owner" : "customer" };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }

      if (isOwner) {
        router.push(nextPath?.startsWith("/owner") ? nextPath : "/owner/dashboard");
      } else {
        router.push(
          nextPath && !nextPath.startsWith("/owner") ? nextPath : "/dashboard"
        );
      }
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[85vh] bg-[#FAF7F2] pt-28 pb-20 px-5 flex items-center justify-center">
      <div className="w-full max-w-md">
        <div className="rounded-[2rem] bg-[#FFFFFF] border border-[#E8D8B5] p-8 sm:p-10 shadow-[0_24px_65px_-28px_rgba(48,37,30,0.18)]">
          <div className="flex justify-center mb-6">
            <BrandLogo variant="dark" size="sm" />
          </div>

          <div className="text-center mb-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F0DF] border border-[#E8D8B5] px-3.5 py-1 text-[10px] uppercase tracking-[0.24em] text-[#7A5C27] font-medium mb-3">
              {isOwner ? (
                <>
                  <ShieldCheck className="w-3 h-3 text-[#C6A15B]" />
                  Verified Owner Portal
                </>
              ) : (
                <>
                  <UserCircle2 className="w-3 h-3 text-[#C6A15B]" />
                  Customer Portal
                </>
              )}
            </span>
            <h1 className="font-serif text-3xl font-medium text-[#30251E]">
              {isOwner
                ? "Owner Sign In"
                : isRegister
                ? "Create Your Account"
                : "Welcome Back"}
            </h1>
            <p className="text-xs text-[#7C6A5C] mt-1.5 font-light">
              {isOwner
                ? "Access venue calendars, booking approvals, payments, and analytics."
                : isRegister
                ? "Register to reserve halls, track approvals, and manage event payments."
                : "Sign in to view your bookings, hold sessions, and track payments."}
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl bg-[#F4DCE5] border border-[#E5C1CE] p-3 text-xs text-[#6E3E50] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegister && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#30251E] mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Priya Sharma"
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C6A15B]/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#30251E] mb-1">
                    Mobile Number
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C6A15B]/50"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#30251E] mb-1">
                Email Address
              </label>
              <input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isOwner ? "owner@grandmoments.example" : "you@example.com"}
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C6A15B]/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#30251E] mb-1">
                Password
              </label>
              <input
                required
                type="password"
                autoComplete={isRegister ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl bg-[#FFFDF8] border border-[#E8D8B5] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C6A15B]/50"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gold w-full rounded-full py-3.5 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              {isRegister ? "Create Customer Account" : "Sign In"}
            </button>
          </form>

          {/* Clearly Labelled Demo Credentials Helper */}
          <div className="mt-6 rounded-2xl bg-[#FFFDF8] border border-[#E8D8B5] p-4 text-[11.5px] text-[#5C4B3F]">
            <p className="flex items-center gap-1.5 font-medium text-[#7A5C27] mb-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#C6A15B]" />
              Demo Account (For Testing)
            </p>
            {isOwner ? (
              <div className="space-y-0.5">
                <p>
                  Email: <code className="text-[#30251E]">owner@grandmoments.example</code>
                </p>
                <p>
                  Password: <code className="text-[#30251E]">GrandOwner@2026</code>
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("owner@grandmoments.example");
                    setPassword("GrandOwner@2026");
                  }}
                  className="mt-2 text-[#7A5C27] underline underline-offset-4 hover:text-[#30251E] cursor-pointer"
                >
                  Auto-fill demo owner credentials
                </button>
              </div>
            ) : (
              <div className="space-y-0.5">
                <p>
                  Email: <code className="text-[#30251E]">ananya@example.com</code>
                </p>
                <p>
                  Password: <code className="text-[#30251E]">Customer@2026</code>
                </p>
                {!isRegister && (
                  <button
                    type="button"
                    onClick={() => {
                      setEmail("ananya@example.com");
                      setPassword("Customer@2026");
                    }}
                    className="mt-2 text-[#7A5C27] underline underline-offset-4 hover:text-[#30251E] cursor-pointer"
                  >
                    Auto-fill demo customer credentials
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 pt-5 border-t border-[#E8D8B5]/80 text-center text-xs text-[#7C6A5C] space-y-2">
            {isOwner ? (
              <p>
                Are you a guest booking an event?{" "}
                <Link href="/login" className="text-[#7A5C27] font-medium hover:underline">
                  Customer Portal Login
                </Link>
              </p>
            ) : isRegister ? (
              <p>
                Already registered?{" "}
                <Link href="/login" className="text-[#7A5C27] font-medium hover:underline">
                  Sign in here
                </Link>
              </p>
            ) : (
              <>
                <p>
                  New to Grand Moments?{" "}
                  <Link href="/register" className="text-[#7A5C27] font-medium hover:underline">
                    Create an account
                  </Link>
                </p>
                <p>
                  Venue management team?{" "}
                  <Link href="/owner/login" className="text-[#7A5C27] font-medium hover:underline">
                    Owner Portal
                  </Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
