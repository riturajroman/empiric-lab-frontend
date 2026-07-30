"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/admin/Toast";

/** Site-wide client providers (public forms + admin share the same toast stack). */
export function AppProviders({ children }: { children: ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
