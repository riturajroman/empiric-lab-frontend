import CourseInquiryForm from "@/components/courses/CourseInquiryForm";
import type { CourseInquiryFormData } from "@/types/courses";
import type { InnerBlogCourseCtaData } from "@/types/innerblog";
import InnerBlogCourseCta from "@/components/innerblog/InnerBlogCourseCta";

type InnerEventSidebarProps = {
  courseCta: InnerBlogCourseCtaData | null;
  inquiryForm: CourseInquiryFormData;
  eventTitle: string;
  eventSlug: string;
};

export default function InnerEventSidebar({
  courseCta,
  inquiryForm,
  eventTitle,
  eventSlug,
}: InnerEventSidebarProps) {
  return (
    <aside id="event-inquiry-form" className="flex w-full flex-col gap-5 lg:sticky lg:top-2.5 lg:self-start">
      {courseCta ? <InnerBlogCourseCta data={courseCta} /> : null}
      <CourseInquiryForm
        data={inquiryForm}
        context={{
          origin: "event",
          eventTitle,
          eventSlug,
        }}
      />
    </aside>
  );
}
