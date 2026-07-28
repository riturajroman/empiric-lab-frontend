"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, type ReactNode } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/**
 * Spam protection for the 8 lead-capture forms (Section 13 / 16 of the
 * architecture plan): Cloudflare Turnstile in fully invisible mode — no
 * badge, no disclaimer text, zero visible pixels — matching the "zero pixel
 * change" constraint. Renders/does nothing and `execute()` resolves to ""
 * when NEXT_PUBLIC_TURNSTILE_SITE_KEY isn't configured yet, in which case
 * the backend (lib/turnstile.ts) fails open, exactly as documented.
 *
 * Usage inside a lead-form client component:
 *   const turnstile = useTurnstile();
 *   ...
 *   {turnstile.node}
 *   ...
 *   const turnstileToken = await turnstile.execute();
 *   await submitLead({ ..., turnstileToken });
 */
export function useTurnstile() {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  // A ref (not state) is intentional: nothing in this hook's render output
  // depends on the token value — execute() below reads it via polling —
  // so there's no reason to trigger a re-render every time it changes.
  const tokenRef = useRef("");

  const setTokenValue = useCallback((t: string) => {
    tokenRef.current = t;
  }, []);

  const renderWidget = useCallback(() => {
    if (!SITE_KEY || !window.turnstile || !containerRef.current || widgetIdRef.current) return;
    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: SITE_KEY,
      size: "invisible",
      callback: (t: string) => setTokenValue(t),
      "error-callback": () => setTokenValue(""),
      "expired-callback": () => setTokenValue(""),
    });
  }, [setTokenValue]);

  useEffect(() => {
    // In case the script (loaded elsewhere on the page) is already ready by mount time.
    if (window.turnstile) renderWidget();
  }, [renderWidget]);

  /** Resolves with a fresh token (or "" if unconfigured/errored — backend fails open). */
  const execute = useCallback((): Promise<string> => {
    if (!SITE_KEY) return Promise.resolve("");
    if (tokenRef.current) return Promise.resolve(tokenRef.current);
    return new Promise((resolve) => {
      const start = Date.now();
      const poll = setInterval(() => {
        if (tokenRef.current || Date.now() - start > 4000) {
          clearInterval(poll);
          resolve(tokenRef.current);
        }
      }, 150);
    });
  }, []);

  /** Call after a submit attempt (success or failure) so the next submit gets a fresh token. */
  const reset = useCallback(() => {
    setTokenValue("");
    if (window.turnstile && widgetIdRef.current) window.turnstile.reset(widgetIdRef.current);
  }, [setTokenValue]);

  const node: ReactNode = SITE_KEY ? (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        strategy="afterInteractive"
        onReady={renderWidget}
      />
      <div ref={containerRef} aria-hidden className="sr-only" />
    </>
  ) : null;

  return { node, execute, reset };
}
