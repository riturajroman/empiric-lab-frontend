"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { UserDashboardShell } from "@/components/user-dashboard/UserDashboardShell";
import { Spinner } from "@/components/admin/ui";

const PUBLIC_PATHS = ["/user-dashboard/login"];

/** Same pattern as `AdminAuthGate` — unauthenticated → redirect to login; only `role === "USER"` sessions allowed (an admin account hitting `/user-dashboard` is out of scope here, per plan Section 7E). */
export function UserAuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, isUser } = useUserAuth();
  const isPublicPath = PUBLIC_PATHS.some((p) => pathname === p);

  useEffect(() => {
    if (loading) return;
    if (!isPublicPath && (!user || !isUser)) {
      router.replace(`/user-dashboard/login?next=${encodeURIComponent(pathname ?? "/user-dashboard")}`);
    }
    if (isPublicPath && user && isUser) {
      router.replace("/user-dashboard");
    }
  }, [loading, user, isUser, isPublicPath, pathname, router]);

  if (isPublicPath) return <>{children}</>;

  if (loading || !user || !isUser) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50">
        <Spinner />
      </div>
    );
  }

  return <UserDashboardShell>{children}</UserDashboardShell>;
}
