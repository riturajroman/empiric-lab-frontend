/** Fire-and-forget public cache bust after admin CMS saves. */
export function bustCmsCache() {
  if (typeof window === "undefined") return;
  void fetch("/api/cms/revalidate", { method: "POST", cache: "no-store" }).catch(() => {
    // Non-blocking — next hard refresh still picks up no-store fetches.
  });
}
