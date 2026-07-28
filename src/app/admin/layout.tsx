import type { Metadata } from "next";
import { AdminAuthProvider } from "@/contexts/AdminAuthContext";
import { ToastProvider } from "@/components/admin/Toast";
import { AdminAuthGate } from "@/components/admin/AdminAuthGate";

// Net-new surface (Section 9 of the plan) — not bound by "zero pixel change".
// noindex: this is an internal tool, never meant to be crawled/indexed.
export const metadata: Metadata = {
  title: "EmpiricLab Admin",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <ToastProvider>
        <AdminAuthGate>{children}</AdminAuthGate>
      </ToastProvider>
    </AdminAuthProvider>
  );
}
