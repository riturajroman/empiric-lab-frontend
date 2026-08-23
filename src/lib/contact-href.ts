/** CTA links to the contact page should land on the enquiry form (not the hero). */
export const CONTACT_FORM_HREF = "/contact-us#enquiry";
export const ADVISOR_FORM_HREF = "/contact-us?reason=talk-to-advisor#enquiry";

/**
 * First real section id from a hash (`#enquiry`, `/contact-us#enquiry#enquiry`).
 * Ignores path-like fragments (`#/safe`) so course URLs never pick up a hash.
 */
export function firstHashId(hrefOrHash: string | null | undefined): string {
  const raw = (hrefOrHash ?? "").trim();
  if (!raw.includes("#")) return "";
  const id = raw.slice(raw.indexOf("#") + 1).split("#")[0]?.trim() ?? "";
  if (!id || id.startsWith("/")) return "";
  return id;
}

export function withContactFormHash(href: string | null | undefined): string {
  const raw = (href ?? "").trim() || "/contact-us";
  const hashIndex = raw.indexOf("#");

  if (hashIndex === 0) {
    const id = firstHashId(raw);
    return id ? `#${id}` : "#";
  }

  const pathPart = hashIndex === -1 ? raw : raw.slice(0, hashIndex);
  const path = pathPart.replace(/\/$/, "") || "/";
  if (path === "/contact-us") return CONTACT_FORM_HREF;
  const id = firstHashId(raw);
  return id ? `${path}#${id}` : path;
}

function contactPathname(href: string): string {
  const raw = href.trim();
  if (!raw) return "";
  try {
    if (/^https?:\/\//i.test(raw)) {
      return new URL(raw).pathname.replace(/\/$/, "") || "/";
    }
  } catch {
    return "";
  }
  const hashIndex = raw.indexOf("#");
  const pathPart = (hashIndex === -1 ? raw : raw.slice(0, hashIndex)).replace(/\/$/, "") || "";
  return pathPart;
}

/** True only for actual contact-page URLs — empty / in-page hashes are not contact. */
export function isContactHref(href: string | null | undefined): boolean {
  const raw = (href ?? "").trim();
  if (!raw) return false;
  const id = firstHashId(raw);
  if (id === "enquiry" || id === "drop-query") return true;
  return contactPathname(raw) === "/contact-us";
}

export function isContactCtaLabel(label: string | null | undefined): boolean {
  return /\b(contact|advisor|counsellor|counselor|enquire|inquiry|talk to|connect with)\b/i.test(
    (label ?? "").trim(),
  );
}

/**
 * Empty / contact / enquiry CTAs open the contact page form.
 * Real paths (`#batches`, `#resources`, `/courses`) stay as-is.
 */
export function toContactEnquiryHref(href: string | null | undefined, force = false): string {
  if (force) return CONTACT_FORM_HREF;
  const raw = (href ?? "").trim();
  if (!raw || raw === "#") return CONTACT_FORM_HREF;
  if (isContactHref(raw)) return CONTACT_FORM_HREF;
  const resolved = withContactFormHash(raw);
  const hashIndex = resolved.indexOf("#");
  const pathPart = (hashIndex === -1 ? resolved : resolved.slice(0, hashIndex)).replace(/\/$/, "") || "";
  const id = firstHashId(resolved);
  if (!pathPart || pathPart === "/contact-us") {
    if (!id || id === "enquiry" || id === "drop-query") return CONTACT_FORM_HREF;
  }
  return resolved;
}

/**
 * Hero CTAs: only the contact-related button goes to the enquiry form.
 * Browse / explore / in-page hashes keep their own targets.
 */
export function resolveHeroCtaHref(
  href: string | null | undefined,
  label: string,
  inPageFallback: string,
): string {
  const raw = (href ?? "").trim();
  if (isContactHref(raw)) return CONTACT_FORM_HREF;
  if (!raw || raw === "#") {
    return isContactCtaLabel(label) ? CONTACT_FORM_HREF : inPageFallback;
  }
  return toContactEnquiryHref(raw);
}
