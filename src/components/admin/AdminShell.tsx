"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Home,
  FolderTree,
  GraduationCap,
  Newspaper,
  Calendar,
  BookOpen,
  Image as ImageIcon,
  Menu as MenuIcon,
  Settings,
  Users,
  ShieldCheck,
  ScrollText,
  Inbox,
  ShoppingCart,
  Award,
  Tag,
  LogOut,
  Laptop,
  UserRound,
  X,
  ChevronDown,
} from "lucide-react";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { touchAdminSession } from "@/lib/auth-session";

type NavItem = { href: string; label: string; icon: typeof Home; defaultAdminOnly?: boolean };

const KNOWLEDGE_CENTER_LINKS = [
  { href: "/admin/blog", label: "Blogs" },
  { href: "/admin/resources/webinars", label: "Webinars" },
  { href: "/admin/resources/meetups/page-settings", label: "Meetups" },
  { href: "/admin/resources/podcasts", label: "Podcasts" },
] as const;

const RESOURCE_LINKS = [
  { href: "/admin/resources/free-ebooks", label: "Free E-Books" },
  { href: "/admin/resources/reference-books", label: "Reference Books" },
  { href: "/admin/resources/free-tools-and-techniques", label: "Free Tools & Techniques" },
  { href: "/admin/resources/interview-questions", label: "Interview Questions" },
  { href: "/admin/resources/practice-exams", label: "Practice Exams" },
  { href: "/admin/resources/placements/page-settings", label: "Placements" },
] as const;

const NAV: NavItem[] = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/home", label: "Home Page", icon: Home },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/courses", label: "Courses", icon: GraduationCap },
  { href: "/admin/knowledge-center", label: "Knowledge Center", icon: Newspaper },
  { href: "/admin/resources", label: "Resources", icon: BookOpen },
  { href: "/admin/events-gallery", label: "Events Gallery", icon: Calendar },
  { href: "/admin/media", label: "Media Library", icon: ImageIcon },
  { href: "/admin/leads", label: "Leads", icon: Inbox },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/coupons", label: "Coupons & Discounts", icon: Tag },
  { href: "/admin/certificates", label: "Certificates", icon: Award },
  { href: "/admin/settings", label: "Site Settings & SEO", icon: Settings },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/admins", label: "Admins", icon: ShieldCheck, defaultAdminOnly: true },
  { href: "/admin/profile", label: "My Profile", icon: UserRound },
  { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
  { href: "/admin/sessions", label: "My Sessions", icon: Laptop },
];

/**
 * Breakpoint: `lg` (1024px) — same as the rest of the admin shell.
 * Desktop: sticky sidebar + sticky header.
 * Mobile: sticky header only (sidebar is a drawer overlay).
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAdminAuth();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const visibleNav = NAV.filter((item) => !item.defaultAdminOnly || user?.isDefaultAdmin);

  // Any typing/click in admin quietly refreshes the session so long CMS work never expires.
  useEffect(() => {
    const onActivity = () => touchAdminSession();
    window.addEventListener("pointerdown", onActivity, { passive: true });
    window.addEventListener("keydown", onActivity, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onActivity);
      window.removeEventListener("keydown", onActivity);
    };
  }, []);

  return (
    <div className="flex min-h-dvh bg-slate-50">
      {/* Desktop sidebar — sticky full viewport height */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col overflow-hidden border-r border-slate-200 bg-white lg:flex">
        <SidebarContent visibleNav={visibleNav} pathname={pathname} />
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex h-dvh w-64 flex-col overflow-hidden bg-white shadow-xl">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4">
              <span className="font-heading text-sm font-bold text-slate-900">EmpiricLab Admin</span>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label="Close" className="cursor-pointer rounded-full p-1.5 hover:bg-slate-100">
                <X className="size-5" />
              </button>
            </div>
            <SidebarContent visibleNav={visibleNav} pathname={pathname} onNavigate={() => setMobileOpen(false)} hideBrand />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky topbar — desktop + mobile */}
        <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur supports-backdrop-filter:bg-white/80 sm:px-6">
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
              <p className="text-xs text-slate-500">
                {user?.isDefaultAdmin ? "Default Admin" : user?.role === "SUPER_ADMIN" ? "Super Admin" : "View Admin"}
              </p>
            </div>
            {user?.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt=""
                className="size-9 rounded-full object-cover ring-1 ring-slate-200"
              />
            ) : (
              <span className="inline-flex size-9 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                <UserRound className="size-4" strokeWidth={2} />
              </span>
            )}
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

        <main className="min-w-0 flex-1 overflow-x-hidden px-4 py-6 sm:px-6 lg:px-8">
          {user?.mustChangePassword && pathname !== "/admin/profile" ? (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 shadow-xs">
              <p>You&apos;re using a temporary password. Please set a new permanent password.</p>
              <Link
                href="/admin/profile"
                className="shrink-0 font-bold text-amber-900 underline-offset-2 hover:underline"
              >
                Change password
              </Link>
            </div>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}

function SidebarContent({
  visibleNav,
  pathname,
  onNavigate,
  hideBrand = false,
}: {
  visibleNav: NavItem[];
  pathname: string | null;
  onNavigate?: () => void;
  hideBrand?: boolean;
}) {
  const isKcActive =
    (pathname?.startsWith("/admin/blog") ||
      pathname?.startsWith("/admin/resources/webinars") ||
      pathname?.startsWith("/admin/resources/meetups") ||
      pathname?.startsWith("/admin/resources/podcasts") ||
      pathname?.startsWith("/admin/podcasts")) ??
    false;

  const isResActive =
    (pathname?.startsWith("/admin/resources/free-ebooks") ||
      pathname?.startsWith("/admin/resources/reference-books") ||
      pathname?.startsWith("/admin/resources/free-tools-and-techniques") ||
      pathname?.startsWith("/admin/resources/interview-questions") ||
      pathname?.startsWith("/admin/resources/practice-exams") ||
      pathname?.startsWith("/admin/resources/placements")) ??
    false;

  const [kcUserOpened, setKcUserOpened] = useState(false);
  const [resUserOpened, setResUserOpened] = useState(false);

  const kcOpen = isKcActive || kcUserOpened;
  const resOpen = isResActive || resUserOpened;

  return (
    <>
      {!hideBrand ? (
        <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-5">
          <span className="font-heading text-base font-bold text-slate-900">EmpiricLab</span>
          <span className="ml-1.5 rounded-full bg-primary-700/10 px-2 py-0.5 text-[11px] font-bold text-primary-700">Admin</span>
        </div>
      ) : null}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {visibleNav.map((item) => {
          if (item.href === "/admin/knowledge-center") {
            return (
              <div key={item.href} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => setKcUserOpened((open) => !open)}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isKcActive ? "bg-primary-700 text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                  aria-expanded={kcOpen}
                >
                  <Newspaper className="size-4.5 shrink-0" strokeWidth={2} />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={`size-4 shrink-0 transition ${kcOpen ? "rotate-0" : "-rotate-90"} ${
                      isKcActive ? "text-white/80" : "text-slate-400"
                    }`}
                    strokeWidth={2}
                  />
                </button>
                {kcOpen ? (
                  <div className="ml-3 space-y-0.5 border-l border-slate-200 pl-2">
                    {KNOWLEDGE_CENTER_LINKS.map((link) => {
                      const childActive =
                        pathname === link.href || (pathname?.startsWith(`${link.href}/`) ?? false);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={onNavigate}
                          className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                            childActive
                              ? "bg-primary-700/10 text-primary-700"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          }

          if (item.href === "/admin/resources") {
            return (
              <div key={item.href} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => setResUserOpened((open) => !open)}
                  className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    isResActive ? "bg-primary-700 text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                  aria-expanded={resOpen}
                >
                  <BookOpen className="size-4.5 shrink-0" strokeWidth={2} />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={`size-4 shrink-0 transition ${resOpen ? "rotate-0" : "-rotate-90"} ${
                      isResActive ? "text-white/80" : "text-slate-400"
                    }`}
                    strokeWidth={2}
                  />
                </button>
                {resOpen ? (
                  <div className="ml-3 space-y-0.5 border-l border-slate-200 pl-2">
                    {RESOURCE_LINKS.map((link) => {
                      const childActive =
                        pathname === link.href || (pathname?.startsWith(`${link.href}/`) ?? false);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={onNavigate}
                          className={`block rounded-lg px-3 py-2 text-sm font-medium transition ${
                            childActive
                              ? "bg-primary-700/10 text-primary-700"
                              : "text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {link.label}
                        </Link>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            );
          }

          const active = pathname === item.href || (pathname?.startsWith(`${item.href}/`) ?? false);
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
