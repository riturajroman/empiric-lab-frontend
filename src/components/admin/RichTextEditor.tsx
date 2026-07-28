"use client";

import { useEffect, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import {
  Bold,
  Italic,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  ImagePlus,
  Undo2,
  Redo2,
  Heading2,
  Heading3,
} from "lucide-react";
import { MediaPickerModal } from "@/components/admin/MediaPickerField";

/**
 * CMS body-content editor (plan Section 2 / 6: "Tiptap Editor for rich text
 * content, media library integration"). Value/onChange are plain HTML
 * strings — stored as-is in the relevant `*.contentHtml` / `*.bodyHtml`
 * Prisma field for each content module.
 */
export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write content…",
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  const [mediaOpen, setMediaOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      // TipTap v3 StarterKit already includes Link — configure it here, don't add Link twice.
      StarterKit.configure({
        link: { openOnClick: false, autolink: true },
      }),
      Image.configure({ inline: false, HTMLAttributes: { class: "rounded-lg" } }),
    ],
    content: value || "",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none focus:outline-none min-h-40 px-3.5 py-3",
      },
    },
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  // Keep the editor in sync if `value` changes externally (e.g. loading a different record).
  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  if (!editor) {
    return <div className="min-h-40 w-full rounded-lg border border-slate-300 bg-slate-50" />;
  }

  return (
    <div className="w-full overflow-hidden rounded-lg border border-slate-300 bg-white focus-within:border-primary-700 focus-within:ring-2 focus-within:ring-primary-700/15">
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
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
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          label="Heading 2"
        >
          <Heading2 className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          label="Heading 3"
        >
          <Heading3 className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <Divider />
        <ToolbarButton active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()} label="Bullet list">
          <List className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()} label="Numbered list">
          <ListOrdered className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()} label="Quote">
          <Quote className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <Divider />
        <ToolbarButton
          active={editor.isActive("link")}
          onClick={() => {
            const url = window.prompt("Link URL");
            if (url) editor.chain().focus().setLink({ href: url }).run();
            else editor.chain().focus().unsetLink().run();
          }}
          label="Link"
        >
          <LinkIcon className="size-4" strokeWidth={2} />
        </ToolbarButton>
        <ToolbarButton onClick={() => setMediaOpen(true)} label="Insert image">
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
      <EditorContent editor={editor} placeholder={placeholder} />

      {mediaOpen ? (
        <MediaPickerModal
          key="richtext-media-picker"
          open
          onClose={() => setMediaOpen(false)}
          onSelect={(asset) => {
            editor.chain().focus().setImage({ src: asset.url, alt: asset.altText ?? "" }).run();
            setMediaOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}

function ToolbarButton({
  active,
  onClick,
  label,
  children,
}: {
  active?: boolean;
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition ${
        active ? "bg-primary-700 text-white" : "text-slate-600 hover:bg-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="mx-0.5 h-5 w-px bg-slate-200" aria-hidden />;
}
