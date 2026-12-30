import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Register Customer Account",
  description: "Create a Grand Moments customer account to hold halls and track celebrations.",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] bg-[#FAF7F2]" />}>
      <AuthForm mode="register" />
    </Suspense>
  );
}
