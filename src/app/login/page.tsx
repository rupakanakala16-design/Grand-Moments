import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Customer Login",
  description: "Sign in to the Grand Moments Customer Portal to manage bookings and payments.",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] bg-[#FAF7F2]" />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
