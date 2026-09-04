"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { AdminShell } from "@/components/admin/AdminShell";
import { Spinner } from "@/components/admin/ui";

const PUBLIC_PATHS = ["/admin/login", "/admin/verify"];

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, isAdmin } = useAdminAuth();
  const isPublicPath = PUBLIC_PATHS.some((p) => pathname === p);
  const isPreviewPath = Boolean(pathname?.includes("/preview"));

  useEffect(() => {
    if (loading) return;
    if (!isPublicPath && (!user || !isAdmin)) {
      router.replace(`/admin/login?next=${encodeURIComponent(pathname ?? "/admin/dashboard")}`);
    }
    if (pathname === "/admin/login" && user && isAdmin) {
      router.replace("/admin/dashboard");
    }
  }, [loading, user, isAdmin, isPublicPath, pathname, router]);

  if (isPublicPath) return <>{children}</>;

  if (loading || !user || !isAdmin) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50">
        <Spinner />
      </div>
    );
  }

  // Previews render full width with no admin sidebar or shell
  if (isPreviewPath) {
    return <div className="min-h-dvh w-full">{children}</div>;
  }

  return <AdminShell>{children}</AdminShell>;
}
