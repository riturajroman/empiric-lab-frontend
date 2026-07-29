import CourseInquiryForm from "@/components/courses/CourseInquiryForm";
import type { CourseInquiryFormData } from "@/types/courses";
import type { InnerBlogCourseCtaData } from "@/types/innerblog";
import InnerBlogCourseCta from "./InnerBlogCourseCta";

type InnerBlogSidebarProps = {
  courseCta: InnerBlogCourseCtaData | null;
  inquiryForm: CourseInquiryFormData;
};

export default function InnerBlogSidebar({ courseCta, inquiryForm }: InnerBlogSidebarProps) {
  return (
    <aside className="flex w-full flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
      {courseCta ? <InnerBlogCourseCta data={courseCta} /> : null}
      <CourseInquiryForm data={inquiryForm} />
    </aside>
  );
}
