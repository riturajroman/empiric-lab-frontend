"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  FolderTree,
  GraduationCap,
  Newspaper,
  BookOpen,
  Users,
  Inbox,
  ShoppingCart,
  IndianRupee,
} from "lucide-react";
import { adminDashboard, type AdminAuditLog, type AdminDashboardStats, type AdminLead } from "@/lib/admin-api";
import { Card, PageHeader, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";

const STAT_CARDS: { key: keyof AdminDashboardStats; label: string; icon: typeof FolderTree; href: string }[] = [
  { key: "categories", label: "Categories", icon: FolderTree, href: "/admin/categories" },
  { key: "courses", label: "Courses", icon: GraduationCap, href: "/admin/courses" },
  { key: "blogPosts", label: "Blog Posts", icon: Newspaper, href: "/admin/blog" },
  { key: "resources", label: "Resources", icon: BookOpen, href: "/admin/resources" },
  { key: "users", label: "Users", icon: Users, href: "/admin/users" },
  { key: "unhandledLeads", label: "Unhandled Leads", icon: Inbox, href: "/admin/leads" },
  { key: "pendingOrders", label: "Pending Orders", icon: ShoppingCart, href: "/admin/orders" },
  { key: "totalRevenue", label: "Total Revenue", icon: IndianRupee, href: "/admin/orders" },
];

export default function AdminDashboardPage() {
  const toast = useToast();
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [activity, setActivity] = useState<AdminAuditLog[]>([]);
  const [leads, setLeads] = useState<AdminLead[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([adminDashboard.stats(), adminDashboard.activity(), adminDashboard.recentLeads()])
      .then(([s, a, l]) => {
        if (cancelled) return;
        setStats(s);
        setActivity(a);
        setLeads(l);
      })
      .catch((err) => toast.error(errorMessage(err, "Could not load dashboard data.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <PageHeader title="Dashboard" description="A quick overview of content, leads, and orders." />

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {STAT_CARDS.map(({ key, label, icon: Icon, href }) => (
              <Link key={key} href={href}>
                <Card className="transition hover:border-primary-700/40 hover:shadow-md">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-9 items-center justify-center rounded-lg bg-primary-700/10 text-primary-700">
                      <Icon className="size-4.5" strokeWidth={2} />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-bold text-slate-900">
                    {key === "totalRevenue" ? `₹${Number(stats?.[key] ?? 0).toLocaleString("en-IN")}` : stats?.[key] ?? 0}
                  </p>
                  <p className="text-sm text-slate-500">{label}</p>
                </Card>
              </Link>
            ))}
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <h2 className="font-heading text-base font-bold text-slate-900">Recent Leads</h2>
              <div className="mt-4 flex flex-col gap-3">
                {leads.length === 0 ? (
                  <p className="text-sm text-slate-500">No leads yet.</p>
                ) : (
                  leads.map((lead) => (
                    <div key={lead.id as string} className="flex items-start justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{(lead.name as string) || "—"}</p>
                        <p className="text-xs text-slate-500">
                          {lead.source as string} · {(lead.email as string) || (lead.phone as string) || ""}
                        </p>
                      </div>
                      <span className="text-xs text-slate-400">{new Date(lead.createdAt as string).toLocaleDateString()}</span>
                    </div>
                  ))
                )}
              </div>
              <Link href="/admin/leads" className="mt-4 inline-block text-sm font-semibold text-primary-700 hover:underline">
                View all leads →
              </Link>
            </Card>

            <Card>
              <h2 className="font-heading text-base font-bold text-slate-900">Recent Activity</h2>
              <div className="mt-4 flex flex-col gap-3">
                {activity.length === 0 ? (
                  <p className="text-sm text-slate-500">No activity yet.</p>
                ) : (
                  activity.slice(0, 8).map((log) => (
                    <div key={log.id} className="flex items-start justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{log.action}</p>
                        <p className="text-xs text-slate-500">
                          {log.entityType} {log.entityId ? `· ${log.entityId.slice(0, 8)}` : ""} · {log.actorEmail ?? log.actorId}
                        </p>
                      </div>
                      <span className="text-xs text-slate-400">{new Date(log.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))
                )}
              </div>
              <Link href="/admin/audit-logs" className="mt-4 inline-block text-sm font-semibold text-primary-700 hover:underline">
                View all activity →
              </Link>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
