"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Video, Calendar } from "lucide-react";
import { userDashboard, type DashboardEnrollment } from "@/lib/user-dashboard-api";
import { Card, PageHeader, Spinner, EmptyState } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

export default function MyWebinarsPage() {
  const toast = useToast();
  const [webinars, setWebinars] = useState<DashboardEnrollment[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await userDashboard.webinars();
        if (!cancelled) setWebinars(res);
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

  return (
    <div>
      <PageHeader title="Purchased Webinars" description="Webinars you've registered for or purchased." />

      <Card>
        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : !webinars || webinars.length === 0 ? (
          <div>
            <EmptyState message="You don't have any registered webinars yet." />
            <div className="pb-4 text-center">
              <Link href="/resources/webinars" className="text-sm font-semibold text-primary-700 hover:underline">
                Browse upcoming webinars →
              </Link>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {webinars.map((enrollment) => (
              <li key={enrollment.id} className="flex items-center gap-3 py-4">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-700/10 text-primary-700">
                  <Video className="size-5" strokeWidth={2} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{enrollment.webinar?.title ?? "Webinar"}</p>
                  {enrollment.webinar?.scheduledAt ? (
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                      <Calendar className="size-3.5" strokeWidth={2} />
                      {new Date(enrollment.webinar.scheduledAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
