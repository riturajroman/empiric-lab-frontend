/**
 * Writes backend/prisma/seed/data/course-pages.json from static course data.
 * Run: npx tsx --tsconfig tsconfig.json scripts/export-course-cms.ts
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { COURSE_CONTENT_BY_SLUG } from "../src/data/courseContentBySlug";
import { COURSE_IDENTITIES } from "../src/data/courseIdentity";
import { COURSE_OFFERS_BY_SLUG } from "../src/data/courseOffers";
import { defaultCourseHeroCms } from "../src/data/courseHeroCms";

const out: Record<string, unknown> = {};

for (const identity of COURSE_IDENTITIES) {
  const page = COURSE_CONTENT_BY_SLUG[identity.slug];
  const offer = COURSE_OFFERS_BY_SLUG[identity.slug];
  if (!page || !offer) {
    throw new Error(`Missing content/offer for ${identity.slug}`);
  }
  out[identity.slug] = {
    page,
    offer,
    hero: defaultCourseHeroCms(
      page.duration,
      page.credential,
      page.partnerTitle,
      page.partnerDescription,
    ),
    certificateImage: identity.certificateImage,
    certificateImageAlt: identity.certificateImageAlt,
    seoDescription: identity.seoDescription,
  };
}

const dest = resolve(__dirname, "../../backend/prisma/seed/data/course-pages.json");
mkdirSync(resolve(dest, ".."), { recursive: true });
writeFileSync(dest, JSON.stringify(out, null, 2));
console.log(`Wrote ${Object.keys(out).length} courses to ${dest}`);
