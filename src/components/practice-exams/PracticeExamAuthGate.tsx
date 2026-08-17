"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Lock } from "lucide-react";
import AuthModal from "@/components/auth/AuthModal";
import { useOptionalSiteAuth } from "@/contexts/SiteAuthContext";

/**
 * Practice exam detail pages require a logged-in user.
 * Guests see a short unlock panel + AuthModal.
 */
export default function PracticeExamAuthGate({ children }: { children: ReactNode }) {
  const siteAuth = useOptionalSiteAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  const loggedIn = Boolean(siteAuth?.user || unlocked);

  useEffect(() => {
    if (siteAuth?.loading || siteAuth?.user || unlocked) return;
    let cancelled = false;
    void (async () => {
      const sessionUser = await siteAuth?.ensureUser();
      if (cancelled) return;
      if (!sessionUser) setAuthOpen(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [siteAuth?.loading, siteAuth?.user, siteAuth?.ensureUser, unlocked]);

  if (siteAuth?.loading && !loggedIn) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center bg-[#F8F9FB]">
        <p className="text-sm font-medium text-[#64748B]">Checking access…</p>
      </div>
    );
  }

  if (!loggedIn) {
    return (
      <>
        <section className="bg-[#F8F9FB] py-16 sm:py-20">
          <div className="container">
            <div className="mx-auto max-w-lg rounded-3xl border border-[#E8EEF5] bg-white px-6 py-10 text-center shadow-[0_12px_36px_rgba(15,23,42,0.06)] sm:px-10">
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary-700/10 text-primary-700">
                <Lock className="size-5" strokeWidth={2.25} />
              </span>
              <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight text-[#0B1B33]">
                Login to start this practice test
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#64748B]">
                Practice exams are available to signed-in learners. Sign up or log in with OTP to continue.
              </p>
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="brand-gradient mt-6 inline-flex h-12 items-center justify-center rounded-xl px-6 text-sm font-bold text-white shadow-[0_12px_28px_rgba(253,51,31,0.28)] transition hover:brightness-105"
              >
                Sign up / Login
              </button>
            </div>
          </div>
        </section>
        <AuthModal
          open={authOpen}
          onClose={() => setAuthOpen(false)}
          onSuccess={(user) => {
            siteAuth?.setUser(user);
            setUnlocked(true);
          }}
        />
      </>
    );
  }

  return <>{children}</>;
}
