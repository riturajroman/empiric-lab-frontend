import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getLegacyCourseRedirects } from "@/data/courseIdentity";

/**
 * TEMP — client preview only.
 * Keeps home + course pages public; everything else → `/`.
 * Delete this file later to restore all pages.
 */
const ALLOWED_PREFIXES = [
  "/courses",
  "/agile",
  "/safe",
  "/pmi",
  "/kanban",
];

const LEGACY_COURSE_REDIRECTS = new Map(
  getLegacyCourseRedirects().map((entry) => [entry.from, entry.to]),
);

export function proxy(request: NextRequest) {
  const host = request.nextUrl.hostname;
  const { pathname } = request.nextUrl;

  const legacyTarget = LEGACY_COURSE_REDIRECTS.get(pathname);
  if (legacyTarget) {
    return NextResponse.redirect(new URL(legacyTarget, request.url), 308);
  }

  // Skip preview gate on local dev
  if (host === "localhost" || host === "127.0.0.1") {
    return NextResponse.next();
  }

  if (pathname === "/") return NextResponse.next();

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
