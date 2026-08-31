"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/admin/Toast";
import HashScrollOnLoad from "@/components/ui/HashScrollOnLoad";
import { SiteAuthProvider } from "@/contexts/SiteAuthContext";
import { ConcurrentSessionHandler } from "@/components/auth/ConcurrentSessionHandler";

/** Site-wide client providers (public forms + auth + toast). */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <SiteAuthProvider>
        <HashScrollOnLoad />
        <ConcurrentSessionHandler />
        {children}
      </SiteAuthProvider>
    </ToastProvider>
  );
}
