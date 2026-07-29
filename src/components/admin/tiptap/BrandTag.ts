import { Mark, mergeAttributes } from "@tiptap/core";

/**
 * Brand "tag" mark — wraps selected text in theme primary blue + bold.
 * Used across Article body, interview intro/description, and other TipTap fields.
 * Renders as <span data-brand-tag class="brand-tag">…</span>
 */
export const BrandTag = Mark.create({
  name: "brandTag",
  inclusive: false,
  parseHTML() {
    return [
      { tag: "span[data-brand-tag]" },
      { tag: "mark.brand-tag" },
      { tag: "span.brand-tag" },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "span",
      mergeAttributes(HTMLAttributes, {
        "data-brand-tag": "",
        class: "brand-tag",
      }),
      0,
    ];
  },
  addCommands() {
    return {
      toggleBrandTag:
        () =>
        ({ commands }) =>
          commands.toggleMark(this.name),
      setBrandTag:
        () =>
        ({ commands }) =>
          commands.setMark(this.name),
      unsetBrandTag:
        () =>
        ({ commands }) =>
          commands.unsetMark(this.name),
    };
  },
});

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    brandTag: {
      toggleBrandTag: () => ReturnType;
      setBrandTag: () => ReturnType;
      unsetBrandTag: () => ReturnType;
    };
  }
}
