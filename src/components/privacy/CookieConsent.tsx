"use client";

import Link from "next/link";
import { Cookie, X } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  clearGoogleTrackingCookies,
  getCookieChoice,
  saveCookieChoice,
  subscribeToCookieChoice,
  type CookieChoice,
} from "@/lib/cookie-consent";

const OpenCookieSettings = createContext<(() => void) | null>(null);
const TAG_SCRIPT_ID = "empiric-google-tag-manager";
const getServerChoice = () => undefined;
const buttonStyle = "min-h-10 cursor-pointer rounded-lg border px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-700";

export function CookieConsentProvider({ children, gtmId }: { children: ReactNode; gtmId: string | null }) {
  const choice = useSyncExternalStore(subscribeToCookieChoice, getCookieChoice, getServerChoice);
  const settings = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (choice === undefined) return;
    const activeScript = document.getElementById(TAG_SCRIPT_ID);

    if (choice !== "optional") {
      if (choice === "essential" || activeScript) clearGoogleTrackingCookies();
      if (activeScript) {
        // An executed container can leave running tags behind. Reload with the new choice.
        activeScript.remove();
        window.location.reload();
      }
      return;
    }

    if (activeScript || !gtmId || !/^GTM-[A-Z0-9]+$/.test(gtmId)) return;
    const tagWindow = window as Window & { dataLayer?: unknown[] };
    (tagWindow.dataLayer ??= []).push({ "gtm.start": Date.now(), event: "gtm.js" });

    const script = document.createElement("script");
    script.id = TAG_SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${gtmId}`;
    document.head.append(script);
  }, [choice, gtmId]);

  function choose(value: CookieChoice) {
    saveCookieChoice(value);
    settings.current?.close();
  }

  const description = (
    <p className="text-sm leading-relaxed text-slate-600">
      Essential cookies and storage support sign-in and checkout.
      Optional cookies help us measure site and campaign performance.{" "}
      <Link
        href="/cookie-policy"
        onClick={() => settings.current?.close()}
        className="font-semibold whitespace-nowrap text-primary-700 underline underline-offset-2"
      >
        Cookie Policy
      </Link>
    </p>
  );

  const actions = (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => choose("essential")}
        className={`${buttonStyle} flex-1 border-primary-700 bg-white whitespace-nowrap text-primary-700 hover:bg-primary-50 lg:flex-none`}
      >
        Essential only
      </button>
      <button
        type="button"
        onClick={() => choose("optional")}
        className={`${buttonStyle} flex-1 border-primary-700 bg-primary-700 whitespace-nowrap text-white hover:bg-primary-800 lg:flex-none`}
      >
        Allow optional cookies
      </button>
    </div>
  );

  return (
    <OpenCookieSettings.Provider value={() => settings.current?.showModal()}>
      {children}
      {choice === null && (
        <section
          aria-labelledby="cookie-banner-title"
          className="allow-select fixed inset-x-3 bottom-26 z-70 mx-auto max-h-[calc(100dvh-7.5rem)] max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:inset-x-6 sm:bottom-28 sm:p-5 lg:bottom-14"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-6">
            <div className="flex items-start gap-3">
              <span className="hidden shrink-0 rounded-xl bg-primary-50 p-2.5 text-primary-700 sm:inline-flex">
                <Cookie className="size-5" aria-hidden />
              </span>
              <div>
                <h2 id="cookie-banner-title" className="mb-1 font-heading text-base font-bold text-slate-900">
                  Your cookie choices
                </h2>
                {description}
              </div>
            </div>
            <div className="shrink-0">{actions}</div>
          </div>
        </section>
      )}
      <dialog
        ref={settings}
        aria-labelledby="cookie-settings-title"
        className="allow-select m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl backdrop:bg-slate-950/55 sm:p-6"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="cookie-settings-title" className="font-heading text-lg font-bold text-slate-900">
            Cookie settings
          </h2>
          <button
            type="button"
            aria-label="Close cookie settings"
            onClick={() => settings.current?.close()}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-primary-700"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {description}
        <p className="my-4 text-sm font-semibold text-slate-700">
          {choice === "optional" ? "Optional cookies allowed" : "Essential cookies only"}
        </p>
        {actions}
      </dialog>
    </OpenCookieSettings.Provider>
  );
}

export function CookieSettingsButton({ className }: { className?: string }) {
  const openSettings = useContext(OpenCookieSettings);

  return (
    <button type="button" aria-haspopup="dialog" onClick={openSettings ?? undefined} className={className}>
      Cookie Settings
    </button>
  );
}
