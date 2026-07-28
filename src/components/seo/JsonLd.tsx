/**
 * Schema Markup / JSON-LD (plan Section 8A) — renders a single invisible
 * `<script type="application/ld+json">` tag. Purely structured-data output,
 * never affects layout/paint, so it satisfies "zero pixel change" by
 * construction on every existing page it's added to.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // JSON-LD requires raw <script> content; `data` is always server-constructed, never raw user
  // input, but some source strings (FAQ answers, blog excerpts) are still free text, so escape
  // "<" defensively to guarantee nothing can prematurely close the surrounding <script> tag.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
