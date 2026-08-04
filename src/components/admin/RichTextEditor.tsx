"use client";

import { useEffect, useId, useRef, useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import {
  Bold,
  Italic,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Unlink,
  ImagePlus,
  Undo2,
  Redo2,
  Heading2,
  Heading3,
  Pilcrow,
  Table as TableIcon,
  Highlighter,
  X,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerField";
import { BrandTag } from "@/components/admin/tiptap/BrandTag";
import { Button, Field, Input } from "@/components/admin/ui";
import {
  normalizeCmsHtml,
  plainTextToListHtml,
  shouldConvertPasteToList,
} from "@/components/ui/CmsRichHtml";

/**
 * CMS rich-text editor (TipTap) — built for non-technical admins.
 * Active formats light up; link becomes "Unlink" when a link is selected;
 * headings show a clear status chip; images open the Media Library modal;
 * tables can be inserted or pasted from external HTML/spreadsheets.
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write content…",
  mediaFolder = "blogs",
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  /** Default folder when inserting images via the Media Library. */
  mediaFolder?: string;
}) {
  const [mediaOpen, setMediaOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [, setTick] = useState(0);
  /** Prevents parent re-renders from resetting TipTap mid-edit (breaks bullet lists). */
  const lastEmittedHtml = useRef(value || "");
  const editorRef = useRef<Editor | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: { openOnClick: false, autolink: true },
        heading: { levels: [2, 3] },
      }),
      BrandTag,
      Image.configure({ inline: false, HTMLAttributes: { class: "rounded-lg my-4 max-w-full" } }),
      TableKit.configure({
        table: { resizable: false, HTMLAttributes: { class: "tiptap-table" } },
      }),
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "tiptap-editor max-w-none focus:outline-none min-h-48 px-3.5 py-3 text-[15px] leading-relaxed text-slate-700",
        "data-placeholder": placeholder,
      },
      handlePaste(_view, event) {
        const htmlClip = event.clipboardData?.getData("text/html")?.trim() || "";
        const textClip = event.clipboardData?.getData("text/plain")?.trim() || "";
        // Convert multi-line role lists (plain or Word/Docs <p>/<br>) into real <ul>.
        // Skip only when clipboard already contains a list.
        if (!shouldConvertPasteToList(htmlClip, textClip)) return false;
        const source = textClip || htmlClip;
        const converted = plainTextToListHtml(source);
        if (!converted.includes("<ul") && !converted.includes("<ol")) return false;
        const ed = editorRef.current;
        if (!ed) return false;
        event.preventDefault();
        ed.chain().focus().insertContent(converted).run();
        return true;
      },
    },
    onCreate: ({ editor: ed }) => {
      editorRef.current = ed;
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML();
      lastEmittedHtml.current = html;
      onChange(html);
    },
    onSelectionUpdate: () => setTick((n) => n + 1),
    onTransaction: () => setTick((n) => n + 1),
    // Safety net: if paste-time list detection ever misses (clipboard quirks,
    // browsers that split multi-line paste into separate paste events, etc.),
    // re-check on blur and promote obvious "role list" paragraphs into a real <ul>.
    onBlur: ({ editor: ed }) => {
      const current = ed.getHTML();
      const normalized = normalizeCmsHtml(current);
      if (normalized !== current && (normalized.includes("<ul") || normalized.includes("<ol"))) {
        ed.commands.setContent(normalized, { emitUpdate: false });
        lastEmittedHtml.current = normalized;
        onChange(normalized);
      }
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    // Ignore echoes of what TipTap just emitted — re-setContent kills bullet lists.
    if (value === lastEmittedHtml.current) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", { emitUpdate: false });
      lastEmittedHtml.current = value || "";
    }
  }, [editor, value]);

  if (!editor) {
    return <div className="min-h-48 w-full rounded-lg border border-slate-300 bg-slate-50" />;
  }

  const isLink = editor.isActive("link");
  const isBrandTag = editor.isActive("brandTag");
  const isH2 = editor.isActive("heading", { level: 2 });
  const isH3 = editor.isActive("heading", { level: 3 });
  const isBullet = editor.isActive("bulletList");
  const isOrdered = editor.isActive("orderedList");
  const isQuote = editor.isActive("blockquote");
  const isTable = editor.isActive("table");

  const formatLabel = isH2
    ? "Heading 2"
    : isH3
      ? "Heading 3"
      : isQuote
        ? "Quote"
        : isBullet
          ? "Bullet list"
          : isOrdered
            ? "Numbered list"
            : isTable
              ? "Table"
              : isBrandTag
                ? "Brand tag"
                : "Paragraph";

  return (
    <div className="rounded-lg border border-slate-300 bg-white">
      <div className="flex flex-wrap items-center gap-1 overflow-hidden rounded-t-lg border-b border-slate-200 bg-slate-50 px-2 py-1.5">
        <ToolbarButton active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()} label="Bold">
          <Bold className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()} label="Italic">
          <Italic className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()} label="Strikethrough">
          <Strikethrough className="size-4" strokeWidth={2} />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          active={!isH2 && !isH3 && !isQuote && !isTable}
          onClick={() => editor.chain().focus().setParagraph().run()}
          label="Normal paragraph"
          text="Normal"
        >
          <Pilcrow className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton
          active={isH2}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          label={isH2 ? "Remove Heading 2 (back to paragraph)" : "Heading 2"}
          text="H2"
        >
          <Heading2 className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton
          active={isH3}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          label={isH3 ? "Remove Heading 3 (back to paragraph)" : "Heading 3"}
          text="H3"
        >
          <Heading3 className="size-4" strokeWidth={2} />
        </ToolbarButton>

        <Divider />

        <ToolbarButton
          active={isBullet}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          label={isBullet ? "Remove bullet list" : "Bullet list"}
        >
          <List className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton
          active={isOrdered}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          label={isOrdered ? "Remove numbered list" : "Numbered list"}
        >
          <ListOrdered className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton
          active={isQuote}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          label={isQuote ? "Remove quote" : "Quote"}
        >
          <Quote className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton
          active={isTable}
          onClick={() => {
            if (isTable) {
              editor.chain().focus().deleteTable().run();
            } else {
              editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
            }
          }}
          label={isTable ? "Remove table" : "Insert table (paste from Excel/Docs also works)"}
          text="Table"
        >
          <TableIcon className="size-4" strokeWidth={2} />
        </ToolbarButton>

        <Divider />

        {isLink ? (
          <ToolbarButton
            active
            onClick={() => editor.chain().focus().unsetLink().run()}
            label="Remove link"
            text="Unlink"
          >
            <Unlink className="size-4" strokeWidth={2} />
          </ToolbarButton>
        ) : (
          <ToolbarButton onClick={() => setLinkOpen(true)} label="Add link" text="Link">
            <LinkIcon className="size-4" strokeWidth={2} />
          </ToolbarButton>
        )}

        <ToolbarButton
          active={isBrandTag}
          onClick={() => {
            // Brand tag = theme blue + bold on the selected text only
            const chain = editor.chain().focus();
            if (isBrandTag) {
              chain.unsetBrandTag();
              if (editor.isActive("bold")) chain.toggleBold();
            } else {
              chain.setBrandTag().setBold();
            }
            chain.run();
          }}
          label={isBrandTag ? "Remove brand tag (blue + bold)" : "Tag selection as brand blue + bold"}
          text="Tag"
        >
          <Highlighter className="size-4" strokeWidth={2} />
        </ToolbarButton>

        <ToolbarButton onClick={() => setMediaOpen(true)} label="Insert image" text="Image">
          <ImagePlus className="size-4" strokeWidth={2} />
        </ToolbarButton>

        <Divider />

        <ToolbarButton onClick={() => editor.chain().focus().undo().run()} label="Undo">
          <Undo2 className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton onClick={() => editor.chain().focus().redo().run()} label="Redo">
          <Redo2 className="size-4" strokeWidth={2} />
        </ToolbarButton>
      </div>

      <div className="flex items-center gap-2 border-b border-slate-100 bg-white px-3 py-1.5">
        <span className="text-[11px] font-semibold tracking-wide text-slate-400 uppercase">Current style</span>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
            isH2 || isH3 || isBrandTag
              ? "bg-primary-700/10 text-primary-700"
              : isTable
                ? "bg-emerald-50 text-emerald-800"
                : isLink
                  ? "bg-amber-50 text-amber-800"
                  : "bg-slate-100 text-slate-700"
          }`}
        >
          {formatLabel}
          {isLink ? " · Link" : ""}
          {isBrandTag && !isH2 && !isH3 ? " · Blue + bold" : ""}
        </span>
        {(isH2 || isH3 || isQuote || isBullet || isOrdered || isLink || isTable || isBrandTag) && (
          <button
            type="button"
            onClick={() => {
              const chain = editor.chain().focus();
              if (isLink) chain.unsetLink();
              if (isBrandTag) chain.unsetBrandTag();
              if (isH2 || isH3) chain.setParagraph();
              if (isQuote) chain.toggleBlockquote();
              if (isBullet) chain.toggleBulletList();
              if (isOrdered) chain.toggleOrderedList();
              if (isTable) chain.deleteTable();
              chain.run();
            }}
            className="ml-auto cursor-pointer text-xs font-semibold text-slate-500 hover:text-primary-700 hover:underline"
          >
            Clear formatting
          </button>
        )}
      </div>

      <EditorContent editor={editor} />

      {mediaOpen ? (
        <MediaPickerModal
          key={`richtext-media-${mediaFolder}`}
          open
          defaultFolder={mediaFolder}
          withAlt
          onClose={() => setMediaOpen(false)}
          onSelect={(asset) => {
            editor.chain().focus().setImage({ src: asset.url, alt: asset.altText ?? "" }).run();
            setMediaOpen(false);
          }}
        />
      ) : null}

      {linkOpen ? <LinkModal editor={editor} onClose={() => setLinkOpen(false)} /> : null}
    </div>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-slate-200" aria-hidden />;
}

function ToolbarButton({
  onClick,
  label,
  active,
  text,
  children,
}: {
  onClick: () => void;
  label: string;
  active?: boolean;
  text?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-xs font-semibold transition ${
        active ? "bg-primary-700 text-white" : "text-slate-600 hover:bg-white hover:text-slate-900"
      }`}
    >
      {children}
      {text ? <span>{text}</span> : null}
    </button>
  );
}

function LinkModal({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const titleId = useId();
  const existing = (editor.getAttributes("link").href as string | undefined) || "";
  const [url, setUrl] = useState(existing);
  const selectedText = editor.state.doc.textBetween(editor.state.selection.from, editor.state.selection.to, " ");

  function apply() {
    const href = url.trim();
    if (!href) {
      editor.chain().focus().unsetLink().run();
      onClose();
      return;
    }
    const withProtocol =
      /^https?:\/\//i.test(href) || href.startsWith("/") || href.startsWith("#") ? href : `https://${href}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href: withProtocol }).run();
    onClose();
  }

  function remove() {
    editor.chain().focus().extendMarkRange("link").unsetLink().run();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-180 flex items-center justify-center p-4" role="presentation">
      <button type="button" aria-label="Close" className="absolute inset-0 cursor-pointer bg-slate-900/50" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 id={titleId} className="font-heading text-base font-bold text-slate-900">
              {existing ? "Edit link" : "Add link"}
            </h3>
            {selectedText ? <p className="mt-1 truncate text-xs text-slate-500">Selected: “{selectedText}”</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer rounded-full p-1 text-slate-500 hover:bg-slate-100"
          >
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-4">
          <Field label="URL">
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://…"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  apply();
                }
              }}
            />
          </Field>
        </div>
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          {existing ? (
            <Button type="button" variant="secondary" onClick={remove}>
              Remove link
            </Button>
          ) : null}
          <Button type="button" onClick={apply}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
}
