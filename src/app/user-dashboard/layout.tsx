import type { Metadata } from "next";
import { UserAuthProvider } from "@/contexts/UserAuthContext";
import { ToastProvider } from "@/components/admin/Toast";
import { UserAuthGate } from "@/components/user-dashboard/UserAuthGate";

// Net-new surface (plan Section 7E) — not bound by "zero pixel change".
// noindex: personal account area, never meant to be crawled/indexed.
export const metadata: Metadata = {
  title: "My Account | EmpiricLab",
  robots: { index: false, follow: false },
};

export default function UserDashboardRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <UserAuthProvider>
      <ToastProvider>
        <UserAuthGate>{children}</UserAuthGate>
      </ToastProvider>
    </UserAuthProvider>
  );
}
