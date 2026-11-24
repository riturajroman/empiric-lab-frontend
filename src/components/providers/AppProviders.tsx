"use client";

import type { ReactNode } from "react";
import { ToastProvider } from "@/components/admin/Toast";
import HashScrollOnLoad from "@/components/ui/HashScrollOnLoad";
import { SiteAuthProvider } from "@/contexts/SiteAuthContext";
import { ConcurrentSessionHandler } from "@/components/auth/ConcurrentSessionHandler";
import { CookieConsentProvider } from "@/components/privacy/CookieConsent";
import { ContentProtectionProvider } from "@/components/shared/ContentProtectionProvider";

/** Site-wide client providers (public forms + auth + toast). */
export function AppProviders({ children, gtmId }: { children: ReactNode; gtmId: string | null }) {
  return (
    <ToastProvider>
      <SiteAuthProvider>
        <HashScrollOnLoad />
        <ConcurrentSessionHandler />
        <ContentProtectionProvider>
          <CookieConsentProvider gtmId={gtmId}>{children}</CookieConsentProvider>
        </ContentProtectionProvider>
      </SiteAuthProvider>
    </ToastProvider>
  );
}
