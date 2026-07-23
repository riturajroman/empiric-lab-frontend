import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * TEMP — client preview only.
 * Keeps home + course pages public; everything else → `/`.
 * Delete this file later to restore all pages.
 */
const ALLOWED_PREFIXES = [
  "/courses",
  "/agile",
  "/scrum",
  "/safe",
  "/devops",
  "/project-management",
  "/cloud",
];

export function proxy(request: NextRequest) {
  const host = request.nextUrl.hostname;
  // Skip preview gate on local dev
  if (host === "localhost" || host === "127.0.0.1") {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;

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
