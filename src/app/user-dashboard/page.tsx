"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GraduationCap, CheckCircle2, Video, ShoppingCart, Award } from "lucide-react";
import { userDashboard, type DashboardOverview } from "@/lib/user-dashboard-api";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { Card, PageHeader, Spinner, EmptyState } from "@/components/admin/ui";
import { errorMessage } from "@/components/admin/Toast";

export default function UserDashboardOverviewPage() {
  const { user } = useUserAuth();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await userDashboard.overview();
        if (!cancelled) setData(res);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <PageHeader title={`Welcome back${user?.name ? `, ${user.name}` : ""}`} description="Here's a snapshot of your learning activity." />

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : error ? (
        <Card>
          <EmptyState message={error} />
        </Card>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard icon={GraduationCap} label="In Progress" value={data.coursesInProgress} href="/user-dashboard/courses" />
            <StatCard icon={CheckCircle2} label="Completed" value={data.coursesCompleted} href="/user-dashboard/courses" />
            <StatCard icon={Video} label="Webinars" value={data.upcomingWebinars} href="/user-dashboard/webinars" />
            <StatCard icon={ShoppingCart} label="Orders" value={data.totalOrders} href="/user-dashboard/orders" />
            <StatCard icon={Award} label="Certificates" value={data.certificatesEarned} href="/user-dashboard/certificates" />
          </div>

          <Card className="mt-6">
            <h2 className="font-heading text-base font-bold text-slate-900">Recent Courses</h2>
            {data.recentCourses.length === 0 ? (
              <div className="mt-2">
                <EmptyState message="You haven't enrolled in any courses yet." />
                <div className="pb-4 text-center">
                  <Link href="/user-dashboard/courses" className="text-sm font-semibold text-primary-700 hover:underline">
                    Browse available courses →
                  </Link>
                </div>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-100">
                {data.recentCourses.map((enrollment) => (
                  <li key={enrollment.id} className="flex items-center justify-between py-3">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{enrollment.course?.title ?? "Course"}</p>
                      <p className="text-xs text-slate-500">
                        {enrollment.completedAt ? "Completed" : `${enrollment.progress}% complete`}
                      </p>
                    </div>
                    <Link href="/user-dashboard/courses" className="text-sm font-semibold text-primary-700 hover:underline">
                      View
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, href }: { icon: typeof GraduationCap; label: string; value: number; href: string }) {
  return (
    <Link href={href} className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-primary-700/40 hover:shadow-md sm:p-5">
      <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary-700/10 text-primary-700">
        <Icon className="size-4.5" strokeWidth={2} />
      </span>
      <p className="mt-3 font-heading text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs font-medium text-slate-500">{label}</p>
    </Link>
  );
}
