/**
 * Helpers for BlogPost.contentJson — TipTap stores `{ html }`, while older
 * seeds used a `{ blocks: [...] }` shape. Both admin and public readers call
 * this so either format still renders.
 */
type LegacyBlock =
  | { type: "paragraph"; text?: string }
  | { type: "heading"; text?: string }
  | { type: "checklist" | "bullets"; items?: string[] }
  | { type: "cta"; label?: string; href?: string }
  | Record<string, unknown>;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function blocksToHtml(blocks: LegacyBlock[]): string {
  const parts: string[] = [];
  for (const block of blocks) {
    const type = String((block as { type?: string }).type || "");
    if (type === "paragraph" && typeof (block as { text?: string }).text === "string") {
      parts.push(`<p>${escapeHtml((block as { text: string }).text)}</p>`);
    } else if (type === "heading" && typeof (block as { text?: string }).text === "string") {
      parts.push(`<h2>${escapeHtml((block as { text: string }).text)}</h2>`);
    } else if ((type === "checklist" || type === "bullets") && Array.isArray((block as { items?: string[] }).items)) {
      const items = (block as { items: string[] }).items
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join("");
      parts.push(`<ul>${items}</ul>`);
    } else if (type === "cta") {
      const label = String((block as { label?: string }).label || "Learn more");
      const href = String((block as { href?: string }).href || "/safe");
      parts.push(`<p><a href="${escapeHtml(href)}">${escapeHtml(label)}</a></p>`);
    }
  }
  return parts.join("");
}

/** Extract TipTap HTML from `contentJson`, converting legacy blocks when needed. */
export function contentJsonToHtml(contentJson: unknown): string {
  if (!contentJson || typeof contentJson !== "object") return "";
  const raw = contentJson as { html?: unknown; blocks?: unknown };
  if (typeof raw.html === "string" && raw.html.trim()) return raw.html;
  if (Array.isArray(raw.blocks)) return blocksToHtml(raw.blocks as LegacyBlock[]);
  return "";
}
