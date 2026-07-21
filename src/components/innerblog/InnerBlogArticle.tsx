import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { InnerBlogArticleData, InnerBlogContentBlock } from "@/types/innerblog";
import InnerBlogShareLinks from "./InnerBlogShareLinks";

export default function InnerBlogArticle({ data }: { data: InnerBlogArticleData }) {
  return (
    <article className="min-w-0">
      <h2 className="font-heading text-[22px] leading-snug font-bold text-[#1E293B] sm:text-[26px] lg:text-[28px]">
        {data.title}
      </h2>

      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-200 pb-4 text-sm text-slate-500">
        <p className="inline-flex flex-wrap items-center gap-x-1">
          <span>by</span>
          {data.authorHref ? (
            <Link
              href={data.authorHref}
              className="cursor-pointer font-semibold text-primary-700 underline-offset-2 hover:underline"
            >
              {data.authorName}
            </Link>
          ) : (
            <span className="font-semibold text-[#0A192F]">{data.authorName}</span>
          )}
        </p>
        <span className="hidden text-slate-300 sm:inline" aria-hidden>
          |
        </span>
        <span>{data.publishedLabel}</span>
        <span className="hidden text-slate-300 sm:inline" aria-hidden>
          |
        </span>
        <span>{data.readTime}</span>
        <span className="hidden text-slate-300 sm:inline" aria-hidden>
          |
        </span>
        <InnerBlogShareLinks title={data.title} shareCount={data.shareCount} />
      </div>

      <div className="relative mt-5 aspect-video overflow-hidden rounded-xl sm:rounded-2xl">
        <Image
          src={data.featuredImage}
          alt={data.featuredImageAlt}
          fill
          className="object-cover"
          sizes="(min-width: 1024px) 65vw, 100vw"
          priority
        />
      </div>

      <div className="mt-6 flex flex-col gap-4 text-[15px] leading-[1.75] text-slate-600 sm:gap-5 sm:text-base sm:leading-[1.8]">
        {data.blocks.map((block) => (
          <Block key={block.id} block={block} />
        ))}
      </div>
    </article>
  );
}

function Block({ block }: { block: InnerBlogContentBlock }) {
  if (block.type === "paragraph") {
    return <p>{block.text}</p>;
  }

  if (block.type === "heading") {
    return (
      <h3 className="font-heading mt-3 text-xl font-bold text-[#0A192F] sm:mt-4 sm:text-[22px]">
        {block.text}
      </h3>
    );
  }

  if (block.type === "checklist") {
    return (
      <ul className="flex flex-col gap-3">
        {block.items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-primary-700">
              <Check className="size-3 text-white" strokeWidth={3} />
            </span>
            <span className="leading-relaxed">{item}</span>
          </li>
        ))}
      </ul>
    );
  }

  if (block.type === "bullets") {
    return (
      <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-[#0A192F]">
        {block.items.map((item) => (
          <li key={item} className="pl-1 leading-relaxed">
            {item}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="py-1">
      <Link
        href={block.href}
        className="brand-gradient inline-flex cursor-pointer items-center gap-2 rounded-lg px-5 py-3 text-sm font-bold text-white shadow-[0_6px_18px_rgba(253,51,31,0.25)] transition hover:brightness-105"
      >
        {block.label}
        <ArrowRight className="size-4" strokeWidth={2.5} />
      </Link>
    </div>
  );
}
