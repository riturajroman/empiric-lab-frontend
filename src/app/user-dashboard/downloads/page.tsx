"use client";

import { useEffect, useState } from "react";
import { FileDown } from "lucide-react";
import { userDashboard, type DashboardDownload } from "@/lib/user-dashboard-api";
import { Card, PageHeader, Spinner, EmptyState } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

export default function MyDownloadsPage() {
  const toast = useToast();
  const [downloads, setDownloads] = useState<DashboardDownload[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await userDashboard.downloads();
        if (!cancelled) setDownloads(res);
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
      <PageHeader title="Downloads" description="History of ebooks, brochures, and certificates you've downloaded." />

      <Card>
        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : !downloads || downloads.length === 0 ? (
          <EmptyState message="No downloads yet." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {downloads.map((d) => (
              <li key={d.id} className="flex items-center gap-3 py-3">
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <FileDown className="size-4.5" strokeWidth={2} />
                </span>
                <div>
                  <p className="text-sm font-medium text-slate-900">{d.type ?? d.resourceType ?? "Download"}</p>
                  <p className="text-xs text-slate-500">{new Date(d.downloadedAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
