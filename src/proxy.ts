import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * TEMP — client preview only.
 * Keeps home + course pages public; everything else → `/`.
 * Delete this file later to restore all pages.
 *
 * IMPORTANT: Do not use hostname === "localhost" to skip the gate.
 * Behind nginx/PM2 the app often receives Host 127.0.0.1, which
 * incorrectly disabled the gate on production (bhavyawebteam.com).
 */
const ALLOWED_PREFIXES = [
  "/courses",
  "/agile",
  "/safe",
  "/pmi",
  "/kanban",
  "/about-us",
  "/about-founder",
  // Net-new, additive surfaces (architecture plan Sections 6/7E) — not part of
  // the client-preview marketing gate; without these, the Admin Panel and User
  // Dashboard would be completely unreachable in production. Full removal of
  // this gate happens at "cutover" once the rest of the site goes live.
  "/admin",
  "/user-dashboard",
];

/** Exact-path allowances (no sub-path matching needed) — SEO crawler entry points must
 * stay reachable even during the client-preview gate. */
const ALLOWED_EXACT_PATHS = ["/sitemap.xml", "/robots.txt"];

/** Old short course URLs → SEO-friendly canonical paths */
const LEGACY_COURSE_REDIRECTS: Record<string, string> = {
  "/safe/ai-empowered-safe-agilist":
    "/safe/ai-empowered-leading-safe-agilist-certification-training",
  "/safe/ai-empowered-safe-scrum-master":
    "/safe/ai-empowered-safe-scrum-master-certification-training",
  "/safe/ai-empowered-popm":
    "/safe/ai-empowered-safe-popm-certification-training",
  "/pmi/pmp": "/pmi/pmp-certification-training",
  "/pmi/dal": "/pmi/disciplined-agile-leadership-dal-certification-training",
  "/pmi/daf": "/pmi/disciplined-agile-foundations-daf-certification-training",
  "/kanban/kanban-system-design":
    "/kanban/kanban-system-design-ksd-certification-training",
  "/kanban/scrum-better-with-kanban":
    "/kanban/scrum-better-with-kanban-sbk-certification-training",
  "/agile/icp-acc": "/agile/agile-coaching-icp-acc-certification-training",
  "/Customer-Grievance": "/customer-grievance",
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const legacyTarget = LEGACY_COURSE_REDIRECTS[pathname];
  if (legacyTarget) {
    return NextResponse.redirect(new URL(legacyTarget, request.url), 308);
  }

  // Only skip the preview gate during local `next dev`
  if (process.env.NODE_ENV === "development") {
    return NextResponse.next();
  }

  if (pathname === "/") return NextResponse.next();
  if (ALLOWED_EXACT_PATHS.includes(pathname)) return NextResponse.next();

  const allowed = ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (allowed) return NextResponse.next();

  return NextResponse.redirect(new URL("/", request.url));
}

export const config = {
  matcher: [
    /*
     * Skip Next internals + static files.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
