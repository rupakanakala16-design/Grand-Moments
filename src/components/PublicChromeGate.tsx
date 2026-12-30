"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function PublicChromeGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isOwnerWorkspace =
    pathname.startsWith("/owner") && pathname !== "/owner/login";
  if (isOwnerWorkspace) return null;
  return <>{children}</>;
}
