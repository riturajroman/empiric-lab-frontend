"use client";

import Script from "next/script";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: Record<string, unknown>) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
      execute?: (container: HTMLElement | string, options?: Record<string, unknown>) => void;
      getResponse?: (widgetId?: string) => string;
    };
  }
}

/**
 * Cloudflare Turnstile site keys:
 * - localhost / 127.0.0.1 → official dummy key (always works; shows "For testing only")
 * - real domains → NEXT_PUBLIC_TURNSTILE_SITE_KEY (must include that hostname in CF dashboard)
 *
 * Production keys return error 110200 on unauthorized hostnames — never use them on
 * localhost unless `localhost` is added under Hostname Management.
 *
 * @see https://developers.cloudflare.com/turnstile/troubleshooting/testing/
 */
const TEST_SITE_KEY = "1x00000000000000000000AA"; // always passes, visible widget
const PROD_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";

function isLocalHostname(hostname: string) {
  return (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "0.0.0.0" ||
    hostname.endsWith(".local")
  );
}

function resolveSiteKey(hostname: string): string | null {
  // Localhost cannot use the production widget unless CF allows it — use test key.
  if (isLocalHostname(hostname)) return TEST_SITE_KEY;
  return PROD_SITE_KEY || null;
}

function subscribeNoop() {
  return () => {};
}

function getClientSiteKey() {
  return resolveSiteKey(window.location.hostname);
}

function getServerSiteKey() {
  // Avoid SSR/client key mismatch (localhost uses the Cloudflare test sitekey).
  return null;
}

/**
 * Visible Cloudflare Turnstile for lead forms.
 * Localhost always uses the official test sitekey so the checkbox renders
 * and forms can be submitted without dashboard hostname changes.
 */
export function useTurnstile() {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);
  const tokenRef = useRef("");
  const failedRef = useRef(false);
  const siteKey = useSyncExternalStore(subscribeNoop, getClientSiteKey, getServerSiteKey);
  const [status, setStatus] = useState<"idle" | "solved" | "error">("idle");

  const renderWidget = useCallback(() => {
    if (!siteKey || !window.turnstile || !containerRef.current || widgetIdRef.current) return;
    try {
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        size: "compact",
        theme: "light",
        appearance: "always",
        // Status updates only from Turnstile callbacks (external), never sync in effects.
        callback: (t: string) => {
          tokenRef.current = t;
          failedRef.current = false;
          setStatus("solved");
        },
        "error-callback": () => {
          tokenRef.current = "";
          failedRef.current = true;
          setStatus("error");
        },
        "expired-callback": () => {
          tokenRef.current = "";
          setStatus("idle");
        },
        "timeout-callback": () => {
          tokenRef.current = "";
          failedRef.current = true;
          setStatus("error");
        },
      });
    } catch {
      failedRef.current = true;
      setStatus("error");
    }
  }, [siteKey]);

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;
    const tryRender = () => {
      if (!cancelled && window.turnstile) renderWidget();
    };

    // Defer so widget mount is not a synchronous setState cascade inside this effect.
    const timer = window.setTimeout(tryRender, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (window.turnstile && widgetIdRef.current) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          /* ignore */
        }
      }
      widgetIdRef.current = undefined;
      tokenRef.current = "";
      failedRef.current = false;
    };
  }, [siteKey, renderWidget]);

  const execute = useCallback((): Promise<string> => {
    if (!siteKey) return Promise.resolve("");
    if (tokenRef.current) return Promise.resolve(tokenRef.current);

    return new Promise((resolve) => {
      const start = Date.now();
      const poll = setInterval(() => {
        if (tokenRef.current) {
          clearInterval(poll);
          resolve(tokenRef.current);
          return;
        }
        if (failedRef.current || Date.now() - start > 15_000) {
          clearInterval(poll);
          resolve(tokenRef.current);
        }
      }, 150);
    });
  }, [siteKey]);

  const reset = useCallback(() => {
    tokenRef.current = "";
    failedRef.current = false;
    setStatus("idle");
    if (window.turnstile && widgetIdRef.current) window.turnstile.reset(widgetIdRef.current);
  }, []);

  const node: ReactNode = siteKey ? (
    <div className="w-full overflow-hidden rounded-xl border border-[#E8EEF5] bg-[#F8FAFC] px-3 py-2.5">
      <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
        Quick security check
      </p>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={renderWidget}
      />
      <div ref={containerRef} className="flex min-h-10 w-full justify-start [&_iframe]:max-w-full" />
      {status === "solved" ? (
        <p className="mt-1.5 text-xs font-medium text-emerald-700">Verified — you can continue.</p>
      ) : null}
      {status === "error" ? (
        <p className="mt-1.5 text-xs text-red-600">
          Security check failed to load. Refresh the page and try again.
        </p>
      ) : null}
    </div>
  ) : null;

  return { node, execute, reset, enabled: Boolean(siteKey) };
}
