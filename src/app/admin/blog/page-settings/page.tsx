"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { adminBlog, type AdminBlogPage } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner, Textarea } from "@/components/admin/ui";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

type TabKey = "title" | "sections" | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "title", label: "Title & Description" },
  { key: "sections", label: "Listing Sections" },
  { key: "seo", label: "SEO" },
];

function asObj(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

function str(obj: Record<string, unknown>, key: string): string {
  const v = obj[key];
  return typeof v === "string" ? v : "";
}

/**
 * Main `/blog` listing settings — title/description, listing section JSON, SEO.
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
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load blog page settings.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const newsletter = asObj(page.newsletterJson);
  const courses = asObj(page.coursesSectionJson);
  const explorer = asObj(page.explorerJson);

  return (
    <div>
      <PageHeader
        title="Blog Page Settings"
        description="Listing intro, newsletter/courses/lead copy, and SEO. Edit membership & course CTAs on each post."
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
              tab === t.key ? "bg-primary-700 text-white" : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "title" ? (
        <div className="w-full space-y-6">
          <Card>
            <Field label="Page title" hint="Shown above the blog listing (e.g. Trending Blogs section heading).">
              <Input
                value={page.title ?? ""}
                onChange={(e) => setPage((p) => (p ? { ...p, title: e.target.value } : p))}
                disabled={!canManage}
              />
            </Field>
            <div className="mt-4">
              <Field label="Page description" hint="Short intro shown beneath the title.">
                <Textarea
                  rows={3}
                  value={page.description ?? ""}
                  onChange={(e) => setPage((p) => (p ? { ...p, description: e.target.value } : p))}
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
            <h3 className="font-heading text-sm font-bold text-slate-900">Explorer labels</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Discover title">
                <Input
                  value={str(explorer, "discoverTitle")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, explorerJson: { ...explorer, discoverTitle: e.target.value } } : p))
                  }
                />
              </Field>
              <Field label="Topics heading">
                <Input
                  value={str(explorer, "topicsHeading")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, explorerJson: { ...explorer, topicsHeading: e.target.value } } : p))
                  }
                />
              </Field>
              <Field label="All articles label">
                <Input
                  value={str(explorer, "allArticlesLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, explorerJson: { ...explorer, allArticlesLabel: e.target.value } } : p))
                  }
                />
              </Field>
              <Field label="Featured card CTA">
                <Input
                  value={str(explorer, "readCtaLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, explorerJson: { ...explorer, readCtaLabel: e.target.value } } : p))
                  }
                />
              </Field>
            </div>
          </Card>

          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Newsletter card</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Title">
                <Input
                  value={str(newsletter, "title")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, newsletterJson: { ...newsletter, title: e.target.value } } : p))
                  }
                />
              </Field>
              <Field label="Button label">
                <Input
                  value={str(newsletter, "buttonLabel")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, newsletterJson: { ...newsletter, buttonLabel: e.target.value } } : p))
                  }
                />
              </Field>
              <Field label="Description" className="sm:col-span-2">
                <Textarea
                  rows={2}
                  value={str(newsletter, "description")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, newsletterJson: { ...newsletter, description: e.target.value } } : p))
                  }
                />
              </Field>
              <Field label="Email placeholder" className="sm:col-span-2">
                <Input
                  value={str(newsletter, "placeholder")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, newsletterJson: { ...newsletter, placeholder: e.target.value } } : p))
                  }
                />
              </Field>
            </div>
          </Card>

          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Courses strip</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Title">
                <Input
                  value={str(courses, "title")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, coursesSectionJson: { ...courses, title: e.target.value } } : p))
                  }
                />
              </Field>
              <Field label="Subtitle">
                <Input
                  value={str(courses, "subtitle")}
                  disabled={!canManage}
                  onChange={(e) =>
                    setPage((p) => (p ? { ...p, coursesSectionJson: { ...courses, subtitle: e.target.value } } : p))
                  }
                />
              </Field>
            </div>
          </Card>

          <p className="text-xs text-slate-500">
            Lead section and inquiry form JSON are stored on this page (seeded). Edit via API or re-run{" "}
            <code className="rounded bg-slate-100 px-1">npm run backfill:blog-ctas</code> to restore defaults.
          </p>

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
