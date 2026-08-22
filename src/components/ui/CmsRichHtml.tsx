/**
 * Shared TipTap HTML renderer — same styles for blog Article body,
 * interview intro/description/answers, and other CMS rich-text fields.
 * Brand tags (span.brand-tag) render as theme-blue + bold.
 */
const RICH_HTML_CLASSES = [
  "cms-rich-html max-w-none",
  "[&_h2]:font-heading [&_h2]:mt-6 [&_h2]:mb-3 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#0B1B33] sm:[&_h2]:text-[22px]",
  "[&_h3]:font-heading [&_h3]:mt-5 [&_h3]:mb-2 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#0B1B33]",
  "[&_p]:my-3",
  /* list-outside with left padding so subsequent wrapped lines align with text after bullet */
  "[&_ul]:my-4 [&_ul]:list-disc [&_ul]:list-outside [&_ul]:pl-5",
  "[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:list-outside [&_ol]:pl-5",
  "[&_li]:my-1.5 [&_li]:list-item [&_li]:leading-relaxed [&_li]:pl-0.5",
  "[&_li>p]:inline [&_li>p]:my-0",
  "[&_blockquote]:my-4 [&_blockquote]:border-l-4 [&_blockquote]:border-primary-700 [&_blockquote]:pl-4 [&_blockquote]:italic",
  "[&_a]:font-bold [&_a]:text-primary-700 [&_a]:underline",
  "[&_img]:my-5 [&_img]:w-full [&_img]:rounded-xl",
  "[&_table]:my-5 [&_table]:w-full [&_table]:border-collapse [&_table]:overflow-hidden [&_table]:rounded-lg",
  "[&_th]:border [&_th]:border-slate-200 [&_th]:bg-slate-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold [&_th]:text-[#0B1B33]",
  "[&_td]:border [&_td]:border-slate-200 [&_td]:px-3 [&_td]:py-2 [&_td]:align-top",
  "[&_.brand-tag]:font-bold [&_.brand-tag]:text-primary-700",
  "[&_span[data-brand-tag]]:font-bold [&_span[data-brand-tag]]:text-primary-700",
].join(" ");

export function looksLikeHtml(value: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(value);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** Flatten TipTap/Word HTML (or plain text) into line items for list detection. */
export function htmlOrTextToLines(value: string): string[] {
  if (!value?.trim()) return [];
  const withBreaks = value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<\/h[1-6]>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\r\n?/g, "\n");
  return withBreaks
    .split("\n")
    .map((line) => line.replace(/^[-*•●]\s+/, "").trim())
    .filter(Boolean);
}

/**
 * Turn pasted / legacy "title: + line items" into TipTap HTML with a real `<ul>`.
 * Example:
 *   This course is ideal for:
 *   Portfolio Managers
 *   PMO Directors
 */
export function plainTextToListHtml(text: string): string {
  const lines = htmlOrTextToLines(text);
  if (lines.length === 0) return "";
  if (lines.length === 1) return `<p>${escapeHtml(lines[0]!)}</p>`;

  const first = lines[0]!;
  const rest = lines.slice(1);
  const titleThenItems = /[:：]\s*$/.test(first) && rest.length >= 2;
  const allShortItems =
    lines.length >= 3 && lines.every((line) => line.length <= 120);

  if (titleThenItems) {
    const items = rest
      .map((line) => `<li><p>${escapeHtml(line)}</p></li>`)
      .join("");
    return `<p>${escapeHtml(first)}</p><ul>${items}</ul>`;
  }
  if (allShortItems) {
    const items = lines
      .map((line) => `<li><p>${escapeHtml(line)}</p></li>`)
      .join("");
    return `<ul>${items}</ul>`;
  }
  return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join("");
}

/** True when clipboard/editor HTML has no real list but looks like a line list. */
export function shouldConvertPasteToList(
  htmlClip: string,
  textClip: string,
): boolean {
  if (/<[uo]l[\s>]/i.test(htmlClip) || /<[uo]l[\s>]/i.test(textClip))
    return false;
  const lines = htmlOrTextToLines(textClip || htmlClip);
  if (lines.length < 2) return false;
  const first = lines[0]!;
  const rest = lines.slice(1);
  if (/[:：]\s*$/.test(first) && rest.length >= 2) return true;
  return lines.length >= 3 && lines.every((line) => line.length <= 120);
}

/**
 * Normalize CMS HTML so FAQ/curriculum answers show bullets even when admins
 * pasted plain lines (or TipTap saved only `<p>` / `<br>` rows) instead of a real list.
 */
export function normalizeCmsHtml(value: string): string {
  if (!value?.trim()) return "";

  // Already a real list — leave alone.
  if (/<[uo]l[\s>]/i.test(value)) return value;

  const lines = htmlOrTextToLines(value);
  if (lines.length >= 2 && shouldConvertPasteToList("", lines.join("\n"))) {
    return plainTextToListHtml(lines.join("\n"));
  }

  // Keep existing HTML that isn't a convert-able line list.
  if (looksLikeHtml(value)) return value;

  return plainTextToListHtml(value);
}

/** Wrap legacy plain text for TipTap; promote line-lists to `<ul>` when obvious. */
export function toEditorHtml(value: string): string {
  return normalizeCmsHtml(value);
}

/** Convert legacy plain paragraphs into a single HTML string for TipTap. */
export function paragraphsToHtml(paragraphs: string[]): string {
  return paragraphs
    .filter((p) => typeof p === "string" && p.trim())
    .map((p) => toEditorHtml(p))
    .join("");
}

export default function CmsRichHtml({
  html,
  className = "",
  as: Tag = "div",
}: {
  html: string;
  className?: string;
  as?: "div" | "span";
}) {
  const normalized = normalizeCmsHtml(html);
  if (!normalized?.trim()) return null;
  if (!looksLikeHtml(normalized)) {
    return <Tag className={className}>{normalized}</Tag>;
  }
  return (
    <Tag
      className={`${RICH_HTML_CLASSES} ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: normalized }}
    />
  );
}
