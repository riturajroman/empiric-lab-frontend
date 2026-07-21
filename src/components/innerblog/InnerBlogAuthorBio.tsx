import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { InnerBlogAuthor } from "@/types/innerblog";

/** Author bio card under the article — matches Figma author box */
export default function InnerBlogAuthorBio({ author }: { author: InnerBlogAuthor }) {
  return (
    <div
      id="author"
      className="mt-8 rounded-2xl border border-[#C45A28] bg-white px-5 py-5 sm:px-7 sm:py-6"
    >
      <div className="flex items-start gap-4 sm:gap-5">
        <Image
          src={author.avatar}
          alt={author.name}
          width={96}
          height={96}
          className="size-18 shrink-0 rounded-full object-cover sm:size-24"
        />

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="font-heading text-xl leading-tight font-bold text-black sm:text-[22px]">
            {author.name}
          </p>
          <p className="mt-1 text-[15px] leading-snug font-bold text-black sm:text-base">
            {author.role}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-black/90 sm:text-[15px] sm:leading-relaxed">
            {author.bio}
          </p>
        </div>
      </div>

      <div className="mt-5 border-t border-[#C45A28] pt-4 sm:mt-6 sm:pt-5">
        <Link
          href={author.moreArticlesHref}
          className="ml-auto flex w-fit cursor-pointer items-center gap-1.5 text-sm font-bold text-[#C45A28] transition hover:brightness-90 sm:text-[15px]"
        >
          {author.moreArticlesLabel}
          <ArrowRight className="size-4" strokeWidth={2.5} />
        </Link>
      </div>
    </div>
  );
}
