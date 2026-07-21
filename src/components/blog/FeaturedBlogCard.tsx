import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Bookmark, Eye } from "lucide-react";
import type { FeaturedBlog } from "@/types/blog";

export default function FeaturedBlogCard({ post }: { post: FeaturedBlog }) {
  return (
    <article className="grid overflow-hidden rounded-2xl bg-[#051C33] shadow-[0_12px_40px_rgba(5,28,51,0.18)] lg:grid-cols-2">
      <div className="relative aspect-16/11 min-h-64 w-full lg:aspect-auto lg:min-h-110">
        <Image
          src={post.image}
          alt={post.title}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-col justify-between gap-8 p-6 sm:p-8 lg:p-10">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Image
                src={post.author.avatar}
                alt={post.author.name}
                width={40}
                height={40}
                className="size-10 shrink-0 rounded-full object-cover ring-2 ring-white/20"
              />
              <div className="min-w-0 text-sm text-white/90">
                <p className="truncate font-semibold text-white">{post.author.name}</p>
                <p className="truncate text-white/70">
                  {post.date} · {post.readTime}
                </p>
              </div>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
              <Eye className="size-3.5" strokeWidth={2} />
              {post.views}
            </span>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="font-heading text-2xl leading-tight font-bold text-white sm:text-[28px] lg:text-[32px]">
              {post.title}
            </h3>
            <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
              {post.excerpt}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={post.href}
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-secondary-700 px-5 py-3 text-sm font-bold text-white transition hover:brightness-110"
          >
            {post.ctaLabel}
            <span className="inline-flex size-6 items-center justify-center rounded-full bg-white/20">
              <ArrowUpRight className="size-3.5" strokeWidth={2.5} />
            </span>
          </Link>

          <button
            type="button"
            className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/35 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
          >
            <Bookmark className="size-4" strokeWidth={2} />
            {post.saveLabel}
          </button>
        </div>
      </div>
    </article>
  );
}
