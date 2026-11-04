import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

/**
 * Bust public CMS caches after an admin save.
 * Called from the browser admin UI (same-origin).
 */
export async function POST() {
  try {
    revalidateTag("cms-content", { expire: 0 });
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/[category]", "page");
    revalidatePath("/[category]/[course]", "page");
    revalidatePath("/blog", "layout");
    revalidatePath("/resources", "layout");
    revalidatePath("/resources/free-tools-and-techniques");
    revalidatePath("/resources/free-tools-and-techniques", "page");
    revalidatePath("/resources/free-ebooks");
    revalidatePath("/resources/free-ebooks", "page");
    revalidatePath("/resources/reference-books");
    revalidatePath("/resources/reference-books", "page");
    revalidatePath("/resources/interview-questions");
    revalidatePath("/resources/interview-questions", "page");
    revalidatePath("/resources/practice-exams");
    revalidatePath("/resources/practice-exams", "page");
    revalidatePath("/resources/webinars");
    revalidatePath("/resources/webinars", "page");
    revalidatePath("/webinars");
    revalidatePath("/webinars", "page");
    revalidatePath("/webinars/[slug]", "page");
    revalidatePath("/webinar");
    revalidatePath("/webinar", "page");
    revalidatePath("/webinar/[slug]", "page");
    revalidatePath("/resources/webinars/[slug]", "page");
    revalidatePath("/resources/meetups");
    revalidatePath("/resources/meetups", "page");
    revalidatePath("/resources/placements");
    revalidatePath("/resources/placements", "page");
    revalidatePath("/resources/podcasts");
    revalidatePath("/resources/podcasts", "page");
    revalidatePath("/contact-us");
    revalidatePath("/consulting");
    revalidatePath("/corporate-training");
    revalidatePath("/about-us");
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      {
        success: false,
        error: err instanceof Error ? err.message : "revalidate failed",
      },
      { status: 500 },
    );
  }
}
