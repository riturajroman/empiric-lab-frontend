"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { adminBlog, type AdminBlogPage } from "@/lib/admin-api";
import {
  Button,
  Card,
  Field,
  Input,
  PageHeader,
  Spinner,
  Textarea,
} from "@/components/admin/ui";
import { LeadStatsEditor } from "@/components/admin/CategoryStructuredFields";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

type TabKey = "title" | "sections" | "form" | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "title", label: "Title & Description" },
  { key: "sections", label: "Listing Sections" },
  { key: "form", label: "Form section" },
  { key: "seo", label: "SEO" },
];

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function str(obj: Record<string, unknown>, key: string): string {
  const v = obj[key];
  return typeof v === "string" ? v : "";
}

/**
 * Main `/blog` listing settings — title/description, listing section JSON, lead/form section, SEO.
 * Per-post membership / sidebar CTAs live on each blog post editor.
 */
export default function AdminBlogPageSettings() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [tab, setTab] = useState<TabKey>("title");
  const [page, setPage] = useState<AdminBlogPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminBlog
      .getPage()
      .then((data) => !cancelled && setPage(data))
      .catch(
        (err) =>
          !cancelled &&
          toast.error(errorMessage(err, "Could not load blog page settings.")),
      )
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function patchLead(patch: Record<string, unknown>) {
    setPage((p) => {
      if (!p) return p;
      const lead = asObj(p.leadJson);
      return { ...p, leadJson: { ...lead, ...patch } };
    });
  }

  function patchLeadForm(patch: Record<string, unknown>) {
    setPage((p) => {
      if (!p) return p;
      const lead = asObj(p.leadJson);
      const form = asObj(lead.form);
      return { ...p, leadJson: { ...lead, form: { ...form, ...patch } } };
    });
  }

  async function handleSave() {
    if (!page) return;
    setSaving(true);
    try {
      const updated = await adminBlog.updatePage({
        title: page.title ?? "",
        description: page.description ?? "",
        newsletterJson: page.newsletterJson ?? {},
        coursesSectionJson: page.coursesSectionJson ?? {},
        leadJson: page.leadJson ?? {},
        explorerJson: page.explorerJson ?? {},
        inquiryFormJson: page.inquiryFormJson ?? {},
      });
      setPage(updated);
      bustCmsCache();
      toast.success("Saved.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !page) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  const courses = asObj(page.coursesSectionJson);
  const explorer = asObj(page.explorerJson);
  const lead = asObj(page.leadJson);
  const leadForm = asObj(lead.form);

  return (
    <div>
      <PageHeader
        title="Blog Page Settings"
        description="Listing intro, courses/lead copy, form section, and SEO. Edit membership & course CTAs on each post."
        actions={
          <Link
            href="/admin/blog"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" strokeWidth={2} /> Back to Blog
          </Link>
        }
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              tab === t.key
                ? "bg-primary-700 text-white"
                : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "title" ? (
        <div className="w-full space-y-6">
          <Card>
            <Field
              label="Page title"
              hint="Shown above the blog listing (e.g. Trending Blogs section heading)."
            >
              <Input
                value={page.title ?? ""}
                onChange={(e) =>
                  setPage((p) => (p ? { ...p, title: e.target.value } : p))
                }
                disabled={!canManage}
              />
            </Field>
            <div className="mt-4">
              <Field
                label="Page description"
                hint="Short intro shown beneath the title."
              >
                <Textarea
                  rows={3}
                  value={page.description ?? ""}
                  onChange={(e) =>
                    setPage((p) =>
                      p ? { ...p, description: e.target.value } : p,
                    )
                  }
                  disabled={!canManage}
                />
              </Field>
            </div>
          </Card>

          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              Save changes
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "sections" ? (
        <div className="w-full space-y-6">
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Explorer labels
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Discover title">
                <Input
                  value={str(explorer, "discoverTitle")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) =>
                      p
                        ? {
                            ...p,
                            explorerJson: {
                              ...explorer,
                              discoverTitle: e.target.value,
                            },
                          }
                        : p,
                    )
                  }
                />
              </Field>
              <Field label="Topics heading">
                <Input
                  value={str(explorer, "topicsHeading")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) =>
                      p
                        ? {
                            ...p,
                            explorerJson: {
                              ...explorer,
                              topicsHeading: e.target.value,
                            },
                          }
                        : p,
                    )
                  }
                />
              </Field>
              <Field label="All articles label">
                <Input
                  value={str(explorer, "allArticlesLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) =>
                      p
                        ? {
                            ...p,
                            explorerJson: {
                              ...explorer,
                              allArticlesLabel: e.target.value,
                            },
                          }
                        : p,
                    )
                  }
                />
              </Field>
              <Field label="Featured card CTA">
                <Input
                  value={str(explorer, "readCtaLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) =>
                      p
                        ? {
                            ...p,
                            explorerJson: {
                              ...explorer,
                              readCtaLabel: e.target.value,
                            },
                          }
                        : p,
                    )
                  }
                />
              </Field>
            </div>
          </Card>

          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Courses strip
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Title">
                <Input
                  value={str(courses, "title")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) =>
                      p
                        ? {
                            ...p,
                            coursesSectionJson: {
                              ...courses,
                              title: e.target.value,
                            },
                          }
                        : p,
                    )
                  }
                />
              </Field>
              <Field label="Subtitle">
                <Input
                  value={str(courses, "subtitle")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) =>
                      p
                        ? {
                            ...p,
                            coursesSectionJson: {
                              ...courses,
                              subtitle: e.target.value,
                            },
                          }
                        : p,
                    )
                  }
                />
              </Field>
            </div>
          </Card>

          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              Save changes
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "form" ? (
        <div className="w-full space-y-6">
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Form section — left content
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Heading + icon stats beside the General Enquiry form on{" "}
              <code className="rounded bg-slate-100 px-1">/blog</code>. Course
              categories keep their own left stats under each category&apos;s
              Form section.
            </p>
            <div className="mt-4 space-y-4">
              <Field label="Left heading">
                <Input
                  value={str(lead, "heading")}
                  onChange={(e) => patchLead({ heading: e.target.value })}
                  disabled={!canManage}
                  placeholder="We have successfully served"
                />
              </Field>
              <LeadStatsEditor
                value={Array.isArray(lead.stats) ? lead.stats : []}
                onChange={(next) => patchLead({ stats: next })}
                disabled={!canManage}
              />
            </div>
          </Card>

          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Form fields (shared site-wide)
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Labels shown on the enquiry form. Category pages reuse this form
              copy; only their left heading/stats differ.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Form title">
                <Input
                  value={str(leadForm, "title")}
                  disabled={!canManage}
                  onChange={(e) => patchLeadForm({ title: e.target.value })}
                />
              </Field>
              <Field label="Submit button">
                <Input
                  value={str(leadForm, "submitLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchLeadForm({ submitLabel: e.target.value })
                  }
                />
              </Field>
              <Field label="Form subtitle" className="sm:col-span-2">
                <Input
                  value={str(leadForm, "subtitle")}
                  disabled={!canManage}
                  onChange={(e) => patchLeadForm({ subtitle: e.target.value })}
                />
              </Field>
              <Field label="First name label">
                <Input
                  value={str(leadForm, "firstNameLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchLeadForm({ firstNameLabel: e.target.value })
                  }
                />
              </Field>
              <Field label="Last name label">
                <Input
                  value={str(leadForm, "lastNameLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchLeadForm({ lastNameLabel: e.target.value })
                  }
                />
              </Field>
              <Field label="Email label">
                <Input
                  value={str(leadForm, "emailLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchLeadForm({ emailLabel: e.target.value })
                  }
                />
              </Field>
              <Field label="Phone label">
                <Input
                  value={str(leadForm, "phoneLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchLeadForm({ phoneLabel: e.target.value })
                  }
                />
              </Field>
              <Field label="Message label" className="sm:col-span-2">
                <Input
                  value={str(leadForm, "messageLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    patchLeadForm({ messageLabel: e.target.value })
                  }
                />
              </Field>
            </div>
          </Card>

          {canManage ? (
            <Button loading={saving} onClick={handleSave}>
              Save changes
            </Button>
          ) : null}
        </div>
      ) : null}

      {tab === "seo" ? (
        <div className="w-full space-y-4">
          <SeoPanel
            entityType="BlogPage"
            entityId={page.id}
            pageHint="These settings power the public blog listing at `/blog`."
          />
        </div>
      ) : null}
    </div>
  );
}
