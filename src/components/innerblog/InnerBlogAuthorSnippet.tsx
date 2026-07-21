import Image from "next/image";
import type { InnerBlogAuthor } from "@/types/innerblog";

/** Compact author card for the sidebar */
export default function InnerBlogAuthorSnippet({ author }: { author: InnerBlogAuthor }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]">
      <Image
        src={author.avatar}
        alt={author.name}
        width={56}
        height={56}
        className="size-14 shrink-0 rounded-full object-cover"
      />
      <div className="min-w-0">
        <p className="font-heading truncate text-base font-bold text-[#0A192F]">{author.name}</p>
        <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-slate-500">{author.role}</p>
      </div>
    </div>
  );
}
