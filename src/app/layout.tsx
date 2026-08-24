import type { Metadata } from "next";
import Script from "next/script";
import { Inter, Montserrat } from "next/font/google";
import { JsonLd } from "@/components/seo/JsonLd";
import { AppProviders } from "@/components/providers/AppProviders";
import { getGtmContainerId, getSiteSettings } from "@/lib/site-settings";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in";

/** Organization schema (plan Section 8A) — sitewide, invisible, so it applies to every
 * page without needing per-page wiring. Contact/social details match Footer.tsx / home.ts. */
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Empiric Management Solutions",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  // Contact details match frontend/src/data/contact.ts (single source of truth for these).
  address: {
    "@type": "PostalAddress",
    streetAddress: "MIG 132, Road #1, KPHB Colony",
    addressLocality: "Hyderabad",
    addressRegion: "Telangana",
    postalCode: "500085",
    addressCountry: "IN",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+91-73-38-38-6668",
    email: "info@empiriclab.in",
    contactType: "customer support",
  },
  sameAs: [
    "https://www.facebook.com/empiricmanagementsolutions/",
    "https://x.com/EmpiricManagem1",
    "https://www.linkedin.com/company/empiric-management-solutions/",
    "https://www.youtube.com/channel/UCYWDEzwLNjZ_bWkjdQVUPOA/",
    "https://www.instagram.com/empiricmanagement/",
  ],
};

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
});

/** Site verification tags (Section 8A, admin-editable SITE_VERIFICATION_GOOGLE/BING SiteSettings)
 * need to read settings, so this is `generateMetadata` instead of a static `metadata` export —
 * every field below stays byte-identical to before when both settings are unset. */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const google = settings.SITE_VERIFICATION_GOOGLE;
  const bing = settings.SITE_VERIFICATION_BING;
  const verification: Metadata["verification"] = {
    ...(typeof google === "string" && google ? { google } : {}),
    ...(typeof bing === "string" && bing ? { other: { "msvalidate.01": bing } } : {}),
  };

  return {
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_SITE_URL ?? "https://empiriclab.in",
    ),
    title: "Empiric Management Solutions | Educate. Empower. Enrich.",
    description:
      "Empiric offers instructor-led Agile, SAFe, Scrum, PMP, Kanban and AI training for professionals, teams, and organizations.",
    ...(Object.keys(verification).length > 0 ? { verification } : {}),
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // GTM container is optional and admin-configurable (SiteSetting `gtm.containerId`,
  // plan Section 14) — sitewide, off by default, zero pixel impact either way.
  const gtmId = await getGtmContainerId();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${montserrat.variable} h-full antialiased overflow-x-hidden w-full max-w-full`}
    >
      {gtmId ? (
        <Script id="gtm-init" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
        </Script>
      ) : null}
      <body className="min-h-full flex flex-col overflow-x-hidden w-full max-w-full">
        {gtmId ? (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${gtmId}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
              title="gtm"
            />
          </noscript>
        ) : null}
        <JsonLd data={organizationJsonLd} />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
