import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Owner Portal Sign In",
  description: "Secure verified owner sign in for Grand Moments management suite.",
};

export default function OwnerLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] bg-[#FAF7F2]" />}>
      <AuthForm mode="owner-login" />
    </Suspense>
  );
}
