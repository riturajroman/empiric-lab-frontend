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
    revalidatePath("/contact-us");
    revalidatePath("/consulting");
    revalidatePath("/corporate-training");
    revalidatePath("/about-us");
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : "revalidate failed" },
      { status: 500 },
    );
  }
}
