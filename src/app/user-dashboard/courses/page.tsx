"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { userDashboard, publicCourses, type DashboardEnrollment, type DashboardCourse } from "@/lib/user-dashboard-api";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { purchaseItem, CheckoutCancelledError } from "@/lib/checkout";
import { Card, PageHeader, Spinner, EmptyState, Button } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

function formatPrice(price?: string | number | null) {
  const n = Number(price ?? 0);
  if (!n) return "Free";
  return `₹ ${n.toLocaleString("en-IN")}`;
}

function courseHref(course?: DashboardCourse | null) {
  if (!course) return "#";
  const categorySlug = course.category?.slug;
  if (categorySlug && course.slug) return `/${categorySlug}/${course.slug}`;
  return course.slug ? `/${course.slug}` : "#";
}

export default function MyCoursesPage() {
  const { user } = useUserAuth();
  const toast = useToast();
  const [enrollments, setEnrollments] = useState<DashboardEnrollment[] | null>(null);
  const [catalog, setCatalog] = useState<DashboardCourse[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [buyingId, setBuyingId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [mine, all] = await Promise.all([userDashboard.courses(), publicCourses.list()]);
        if (!cancelled) {
          setEnrollments(mine);
          setCatalog(all);
        }
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const enrolledCourseIds = new Set((enrollments ?? []).map((e) => e.courseId).filter(Boolean));
  const availableCourses = (catalog ?? []).filter((c) => !enrolledCourseIds.has(c.id));

  async function handleBuy(course: DashboardCourse) {
    setBuyingId(course.id);
    try {
      await purchaseItem({ itemType: "COURSE", itemId: course.id, prefill: { name: user?.name ?? undefined, email: user?.email } });
      toast.success(`Enrolled in "${course.title}"!`);
      const [mine, all] = await Promise.all([userDashboard.courses(), publicCourses.list()]);
      setEnrollments(mine);
      setCatalog(all);
    } catch (err) {
      if (!(err instanceof CheckoutCancelledError)) toast.error(errorMessage(err));
    } finally {
      setBuyingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="My Courses" description="Courses you're enrolled in." />

      <Card>
        {!enrollments || enrollments.length === 0 ? (
          <EmptyState message="You haven't enrolled in any courses yet — browse available courses below." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {enrollments.map((enrollment) => {
              const href = courseHref(enrollment.course);
              return (
                <li key={enrollment.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-700/10 text-primary-700">
                      <GraduationCap className="size-5" strokeWidth={2} />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{enrollment.course?.title ?? "Course"}</p>
                      <p className="text-xs text-slate-500">{enrollment.course?.category?.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                      Active Enrolment
                    </span>
                    {href && href !== "#" ? (
                      <Link
                        href={href}
                        className="inline-flex h-9 items-center justify-center rounded-lg bg-primary-700/10 px-3 text-xs font-semibold text-primary-700 hover:bg-primary-700/20"
                      >
                        View Course Details
                      </Link>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <div className="mt-8">
        <h2 className="font-heading text-base font-bold text-slate-900">Browse Available Courses</h2>
        <p className="mt-1 text-sm text-slate-500">Enroll in a new course — secure checkout powered by Razorpay.</p>

        {availableCourses.length === 0 ? (
          <Card className="mt-4">
            <EmptyState message="No additional courses available right now." />
          </Card>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {availableCourses.map((course) => {
              const href = courseHref(course);
              return (
                <Card key={course.id} className="flex flex-col">
                  <p className="text-xs font-semibold tracking-wide text-secondary-700 uppercase">
                    {course.category?.name}
                  </p>
                  <h3 className="mt-1 font-heading text-base font-bold text-slate-900">
                    <Link href={href} className="cursor-pointer transition hover:text-primary-700 hover:underline">
                      {course.title}
                    </Link>
                  </h3>
                  {course.shortDescription ? (
                    <p className="mt-1.5 line-clamp-2 text-sm text-slate-500">{course.shortDescription}</p>
                  ) : null}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-heading text-lg font-bold text-slate-900">{formatPrice(course.price)}</span>
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={href}
                        className="inline-flex h-10 cursor-pointer items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        View Course
                      </Link>
                      <Button
                        onClick={() => handleBuy(course)}
                        loading={buyingId === course.id}
                        disabled={buyingId !== null}
                        className="cursor-pointer"
                      >
                        {Number(course.price ?? 0) > 0 ? "Buy Now" : "Enroll Free"}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
