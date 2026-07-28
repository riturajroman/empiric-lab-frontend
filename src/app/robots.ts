import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/site-settings";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in").replace(/\/$/, "");

/** `app/robots.ts` (plan Section 8A) — native Next.js convention, auto-served at `/robots.txt`.
 * Blocks the two net-new internal-tool areas (Admin Panel, User Dashboard — both already
 * `noindex` at the page level too, this is belt-and-suspenders) and points at the sitemap.
 * Admin-editable `ROBOTS_BLOCK_ALL` SiteSetting lets ops block all crawlers during staging/
 * client-preview without a code change; defaults to fully open when unset. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  const blockAll = settings.ROBOTS_BLOCK_ALL === true;

  return {
    rules: {
      userAgent: "*",
      ...(blockAll
        ? { disallow: "/" }
        : { allow: "/", disallow: ["/admin", "/admin/", "/user-dashboard", "/user-dashboard/"] }),
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
