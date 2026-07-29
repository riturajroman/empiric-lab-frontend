import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/types/blog";

export default function BlogCard({ post }: { post: BlogPost }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(15,23,42,0.06)]">
      <Link href={post.href} className="group relative block aspect-16/10 cursor-pointer overflow-hidden bg-slate-100">
        {post.image ? (
          <Image
            src={post.image}
            alt={post.imageAlt || post.title}
            fill
            sizes="(min-width: 1024px) 35vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : null}
        <span className="absolute top-3 left-3 rounded-md bg-secondary-700 px-2.5 py-1 text-[11px] font-bold tracking-wide text-white uppercase">
          {post.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
        <Link href={post.href} className="cursor-pointer">
          <h3 className="font-heading text-lg leading-snug font-bold text-[#0A192F] transition hover:text-primary-700 sm:text-xl">
            {post.title}
          </h3>
        </Link>
        <p className="line-clamp-3 text-sm leading-relaxed text-slate-500">{post.excerpt}</p>

        <div className="mt-auto flex items-center gap-3 border-t border-slate-100 pt-4">
          <Image
            src={post.author.avatar}
            alt={post.author.name}
            width={36}
            height={36}
            className="size-9 rounded-full object-cover"
          />
          <div className="min-w-0 text-sm">
            <p className="truncate font-semibold text-[#0A192F]">By {post.author.name}</p>
            <p className="truncate text-slate-500">
              {post.date} · {post.readTime}
            </p>
          </div>
        </div>
      </div>
    </article>
  );
}
