"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { ShieldAlert, Laptop, ArrowRight, X } from "lucide-react";

export function ConcurrentSessionHandler() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string>(
    "Your session was closed because this account was signed in from another device or browser.",
  );
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    function handleTerminated(e: Event) {
      const customEvent = e as CustomEvent<{ message?: string }>;
      if (customEvent.detail?.message) {
        setMessage(customEvent.detail.message);
      }
      setOpen(true);
    }

    window.addEventListener(
      "el-concurrent-session-terminated",
      handleTerminated,
    );
    return () => {
      window.removeEventListener(
        "el-concurrent-session-terminated",
        handleTerminated,
      );
    };
  }, []);

  if (!open) return null;

  const isAdminPath = pathname?.startsWith("/admin");
  const isDashboardPath = pathname?.startsWith("/user-dashboard");

  const handleLoginRedirect = () => {
    setOpen(false);
    if (isAdminPath) {
      router.push("/admin/login");
    } else if (isDashboardPath) {
      router.push("/user-dashboard/login");
    } else {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("el-open-auth-modal"));
      }
      router.push("/user-dashboard/login");
    }
  };

  return (
    <div className="fixed inset-0 z-9999 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="session-terminated-title"
        className="relative w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/50 shadow-2xl p-6 text-slate-900 dark:text-white"
      >
        <button
          onClick={() => setOpen(false)}
          className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4">
          <div className="shrink-0 w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-800 flex items-center justify-center text-amber-600 dark:text-amber-400">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3
              id="session-terminated-title"
              className="text-lg font-bold text-slate-900 dark:text-white"
            >
              Session Signed Out
            </h3>
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400 mt-0.5">
              Active on Another Device
            </p>
          </div>
        </div>

        <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
          <p>{message}</p>
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
            <Laptop className="w-3.5 h-3.5" />
            <span>
              EmpiricLab allows 1 active session per account for security.
            </span>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          >
            Dismiss
          </button>
          <button
            type="button"
            onClick={handleLoginRedirect}
            className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-amber-600 hover:bg-amber-500 active:bg-amber-700 shadow-md shadow-amber-600/20 flex items-center justify-center gap-1.5 transition-all"
          >
            <span>Sign In Again</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
