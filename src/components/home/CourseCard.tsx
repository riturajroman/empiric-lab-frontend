import Image from "next/image";
import Link from "next/link";
import type { Course } from "@/types/home";

export default function CourseCard({ course }: { course: Course }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0px_1px_3px_1px_rgba(0,0,0,0.15),0px_1px_2px_rgba(0,0,0,0.3)]">
      <div className="relative aspect-366/240 w-full shrink-0">
        <Image src={course.image} alt={course.title} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <h3 className="font-heading text-xl font-bold text-black">{course.title}</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-black">
          <div className="flex flex-col gap-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Image src="/images/courses/icon-thumbsup.svg" alt="" width={16} height={15} />
              100% assured results
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Image src="/images/courses/icon-calendar.svg" alt="" width={16} height={16} />
              {course.date}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <span className="flex items-center gap-1.5 font-medium">
              <Image src="/images/courses/icon-bonus.svg" alt="" width={16} height={16} />
              {course.bonusLabel}
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <Image src="/images/courses/icon-training.svg" alt="" width={18} height={18} />
              {course.trainingDuration}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {Array.from({ length: 5 }).map((_, index) => (
            <Image
              key={index}
              src="/images/courses/icon-star.svg"
              alt=""
              width={24}
              height={24}
              className={index < course.rating ? "opacity-100" : "opacity-20"}
            />
          ))}
        </div>

        <div className="mt-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-4 pt-2">
          <div className="flex items-baseline gap-2">
            <span className="flex items-center font-heading text-xl 2xl:text-2xl font-bold text-black">
              <Image src="/images/courses/icon-rupee-1.svg" alt="" width={20} height={20} />
              {course.price.toLocaleString("en-IN")}
            </span>
            <span className="font-heading text-lg text-base-300 line-through">
              {course.originalPrice.toLocaleString("en-IN")}
            </span>
          </div>
          <Link
            href={`/${course.category}/${course.slug}`}
            className="inline-flex items-center justify-center rounded-full bg-primary-700 px-6 py-3 font-medium text-white transition hover:bg-primary-500"
          >
            Buy Course
          </Link>
        </div>
      </div>
    </article>
  );
}
