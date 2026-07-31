"use client";

import { useEffect, useState } from "react";
import { Award, Download } from "lucide-react";
import { userCertificates, type DashboardCertificate } from "@/lib/user-dashboard-api";
import { Card, PageHeader, Spinner, EmptyState } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

export default function MyCertificatesPage() {
  const toast = useToast();
  const [certificates, setCertificates] = useState<DashboardCertificate[] | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await userCertificates.mine();
        if (!cancelled) setCertificates(res);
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
      <PageHeader title="Certificates" description="Certificates earned for your completed courses." />

      <Card>
        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : !certificates || certificates.length === 0 ? (
          <EmptyState message="You haven't earned any certificates yet — complete a course to unlock one." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {certificates.map((cert) => (
              <li key={cert.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary-700/10 text-secondary-700">
                    <Award className="size-5" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {cert.title || cert.course?.title || "Certificate"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {cert.certificateNumber} · Issued{" "}
                      {new Date(cert.issuedAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                    </p>
                  </div>
                </div>
                {cert.downloadUrl ? (
                  <a
                    href={cert.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-primary-700 px-4 text-sm font-semibold text-white transition hover:brightness-110"
                  >
                    <Download className="size-4" strokeWidth={2} />
                    Download
                  </a>
                ) : (
                  <span className="text-xs font-semibold text-slate-400">Preparing PDF…</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
