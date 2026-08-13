"use client";

/**
 * Layout shell for the User Dashboard (plan Section 7E) — net-new surface,
 * not bound by "zero pixel change" (that constraint only covers the existing
 * 30 marketing/content routes). Deliberately reuses the same Tailwind design
 * tokens (primary-700/secondary-700, font-heading) and the shared UI
 * primitives from `@/components/admin/ui` — "no new UI library" rule applies
 * here exactly as it does to the Admin Panel.
 */
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  GraduationCap,
  Video,
  ShoppingCart,
  Award,
  Download,
  UserRound,
  Laptop,
  Settings,
  Menu as MenuIcon,
  LogOut,
  X,
} from "lucide-react";
import { useUserAuth } from "@/contexts/UserAuthContext";

type NavItem = { href: string; label: string; icon: typeof LayoutDashboard };

const NAV: NavItem[] = [
  { href: "/user-dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/user-dashboard/courses", label: "My Courses", icon: GraduationCap },
  { href: "/user-dashboard/webinars", label: "Webinars", icon: Video },
  { href: "/user-dashboard/orders", label: "Orders", icon: ShoppingCart },
  { href: "/user-dashboard/certificates", label: "Certificates", icon: Award },
  { href: "/user-dashboard/downloads", label: "Downloads", icon: Download },
  { href: "/user-dashboard/profile", label: "Profile", icon: UserRound },
  { href: "/user-dashboard/sessions", label: "Sessions", icon: Laptop },
  { href: "/user-dashboard/settings", label: "Account Settings", icon: Settings },
];

export function UserDashboardShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useUserAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-dvh bg-slate-50">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <SidebarContent pathname={pathname} />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex w-64 flex-col bg-white">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5">
              <Link href="/" className="inline-flex items-center gap-2" onClick={() => setMobileOpen(false)}>
                <Image src="/logo.png" alt="Empiric Lab" width={120} height={36} className="h-8 w-auto" priority />
              </Link>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close" className="cursor-pointer rounded-full p-1.5 hover:bg-slate-100">
                <X className="size-5" />
              </button>
            </div>
            <SidebarContent pathname={pathname} onNavigate={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}

      <div className="flex min-h-dvh flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="cursor-pointer rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <MenuIcon className="size-5" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-slate-900">{user?.name || user?.email}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            <button
              type="button"
              onClick={() => logout()}
              aria-label="Log out"
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <LogOut className="size-4" strokeWidth={2} />
            </button>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {user?.mustChangePassword && pathname !== "/user-dashboard/settings" ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              <p>You&apos;re using a temporary password. Please set a new one.</p>
              <Link
                href="/user-dashboard/settings"
                className="shrink-0 font-bold text-amber-900 underline-offset-2 hover:underline"
              >
                Change password
              </Link>
            </div>
          ) : null}
          {!(user?.name?.trim() && user?.phone?.trim()) && pathname !== "/user-dashboard/profile" ? (
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
              <p>
                Your profile is incomplete. Add your name and phone so forms and invoices stay seamless.
              </p>
              <Link
                href="/user-dashboard/profile"
                className="shrink-0 font-bold text-amber-900 underline-offset-2 hover:underline"
              >
                Update profile
              </Link>
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarContent({ pathname, onNavigate }: { pathname: string | null; onNavigate?: () => void }) {
  return (
    <>
      <div className="flex h-16 shrink-0 items-center gap-2 border-b border-slate-200 px-5">
        <Link href="/" className="inline-flex min-w-0 items-center">
          <Image src="/logo.png" alt="Empiric Lab" width={130} height={40} className="h-9 w-auto" priority />
        </Link>
        <span className="shrink-0 rounded-full bg-secondary-700/10 px-2 py-0.5 text-[11px] font-bold text-secondary-700">
          My Account
        </span>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {NAV.map((item) => {
          const active = pathname === item.href || (item.href !== "/user-dashboard" && (pathname?.startsWith(`${item.href}/`) ?? false));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-primary-700 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <Icon className="size-4.5 shrink-0" strokeWidth={2} />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
