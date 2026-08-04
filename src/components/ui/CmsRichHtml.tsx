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
  /* list-inside so bullets survive accordion/card overflow-hidden ancestors */
  "[&_ul]:my-4 [&_ul]:list-disc [&_ul]:list-inside [&_ul]:pl-0",
  "[&_ol]:my-4 [&_ol]:list-decimal [&_ol]:list-inside [&_ol]:pl-0",
  "[&_li]:my-1.5 [&_li]:list-item [&_li]:leading-relaxed",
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

/** Wrap legacy plain text for TipTap; leave existing HTML untouched. */
export function toEditorHtml(value: string): string {
  if (!value?.trim()) return "";
  if (looksLikeHtml(value)) return value;
  return `<p>${escapeHtml(value)}</p>`;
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
  if (!html?.trim()) return null;
  if (!looksLikeHtml(html)) {
    return <Tag className={className}>{html}</Tag>;
  }
  return (
    <Tag
      className={`${RICH_HTML_CLASSES} ${className}`.trim()}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
