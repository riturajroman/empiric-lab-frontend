"use client";

import { useEffect, useRef } from "react";
import { useOptionalSiteAuth } from "@/contexts/SiteAuthContext";

export type LeadPrefill = {
  name?: string;
  email?: string;
  phone?: string;
  company?: string;
};

/**
 * Prefill public lead forms once from the logged-in user's profile.
 * Does not overwrite fields the user has already typed.
 */
export function useLeadPrefill(apply: (prefill: LeadPrefill) => void) {
  const siteAuth = useOptionalSiteAuth();
  const applied = useRef(false);

  useEffect(() => {
    if (applied.current) return;
    const user = siteAuth?.user;
    if (!user) return;
    const name = user.name?.trim() || "";
    const phone = user.phone?.trim() || "";
    if (!name && !phone && !user.email) return;
    applied.current = true;
    apply({
      name: name || undefined,
      email: user.email || undefined,
      phone: phone || undefined,
      company: user.company?.trim() || undefined,
    });
  }, [siteAuth?.user, apply]);
}
