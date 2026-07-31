import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Legacy short course URLs → SEO-friendly canonical paths.
 * Site-wide preview gate removed — all public routes are reachable.
 * Admin / user-dashboard stay protected by their own auth gates.
 */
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

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Skip Next internals + static files.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
