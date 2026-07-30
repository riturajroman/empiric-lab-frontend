"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/admin/Toast";
import { SiteAuthProvider } from "@/contexts/SiteAuthContext";

/** Site-wide client providers (public forms + auth + toast). */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <SiteAuthProvider>{children}</SiteAuthProvider>
    </ToastProvider>
  );
}
