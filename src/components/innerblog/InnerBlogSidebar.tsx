import CourseInquiryForm from "@/components/courses/CourseInquiryForm";
import type { CourseInquiryFormData } from "@/types/courses";
import type { InnerBlogCourseCtaData } from "@/types/innerblog";
import InnerBlogCourseCta from "./InnerBlogCourseCta";

type InnerBlogSidebarProps = {
  courseCta: InnerBlogCourseCtaData | null;
  inquiryForm: CourseInquiryFormData;
  blogTitle: string;
  blogSlug: string;
};

export default function InnerBlogSidebar({
  courseCta,
  inquiryForm,
  blogTitle,
  blogSlug,
}: InnerBlogSidebarProps) {
  return (
    <aside className="flex w-full flex-col gap-5 lg:sticky lg:top-2.5 lg:self-start">
      {courseCta ? <InnerBlogCourseCta data={courseCta} /> : null}
      <CourseInquiryForm
        data={inquiryForm}
        context={{
          origin: "blog-post",
          blogTitle,
          blogSlug,
        }}
      />
    </aside>
  );
}
