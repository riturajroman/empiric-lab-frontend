"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { adminEventsGallery, type AdminEventsGalleryPage } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Spinner, Textarea } from "@/components/admin/ui";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { LeadStatsEditor } from "@/components/admin/CategoryStructuredFields";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { bustCmsCache } from "@/lib/cms-revalidate";

type TabKey = "title" | "sections" | "form" | "seo";

const TABS: { key: TabKey; label: string }[] = [
  { key: "title", label: "Title & Description" },
  { key: "sections", label: "Listing Sections" },
  { key: "form", label: "Form & Inquiries" },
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

export default function AdminEventsGalleryPageSettings() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  const [tab, setTab] = useState<TabKey>("title");
  const [page, setPage] = useState<AdminEventsGalleryPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminEventsGallery
      .getPage()
      .then((data) => !cancelled && setPage(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load page settings.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function patchExplorer(patch: Record<string, unknown>) {
    setPage((p) => {
      if (!p) return p;
      const ex = asObj(p.explorerJson);
      return { ...p, explorerJson: { ...ex, ...patch } };
    });
  }

  function patchCourses(patch: Record<string, unknown>) {
    setPage((p) => {
      if (!p) return p;
      const c = asObj(p.coursesSectionJson);
      return { ...p, coursesSectionJson: { ...c, ...patch } };
    });
  }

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

  function patchInquiry(patch: Record<string, unknown>) {
    setPage((p) => {
      if (!p) return p;
      const inq = asObj(p.inquiryFormJson);
      return { ...p, inquiryFormJson: { ...inq, ...patch } };
    });
  }

  async function handleSave() {
    if (!page) return;
    setSaving(true);
    try {
      const updated = await adminEventsGallery.updatePage({
        title: page.title ?? "",
        description: page.description ?? "",
        coursesSectionJson: page.coursesSectionJson ?? {},
        leadJson: page.leadJson ?? {},
        explorerJson: page.explorerJson ?? {},
        inquiryFormJson: page.inquiryFormJson ?? {},
      });
      setPage(updated);
      bustCmsCache();
      toast.success("Page settings saved successfully.");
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

  const explorer = asObj(page.explorerJson);
  const courses = asObj(page.coursesSectionJson);
  const lead = asObj(page.leadJson);
  const leadForm = asObj(lead.form);
  const inq = asObj(page.inquiryFormJson);

  const saveButton = canManage ? (
    <Button loading={saving} onClick={handleSave}>
      Save Settings
    </Button>
  ) : null;

  return (
    <div>
      <PageHeader
        title="Events Gallery Page Settings"
        description="Configure the main /events-gallery listing copy, headings, and SEO metadata."
        actions={
          <Link
            href="/admin/events-gallery"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="size-4" strokeWidth={2} /> Back to Events Gallery
          </Link>
        }
      />

      <div className="mb-6 flex gap-2 border-b border-slate-200 pb-4">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm font-semibold transition ${
              tab === t.key
                ? "bg-[#0B1B33] text-white"
                : "bg-white text-slate-600 hover:bg-slate-100 ring-1 ring-slate-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "title" && (
        <div className="space-y-6">
          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">Hero Section Copy</h3>
            <p className="text-xs text-slate-500">
              Controls the main title and subtitle at the top of the /events-gallery listing page.
            </p>
            <Field label="Page Main Heading">
              <Input
                value={page.title || ""}
                onChange={(e) => setPage({ ...page, title: e.target.value })}
                placeholder="e.g. Events & Agile Community Gatherings"
              />
            </Field>
            <Field label="Page Subtitle / Description">
              <Textarea
                rows={3}
                value={page.description || ""}
                onChange={(e) => setPage({ ...page, description: e.target.value })}
                placeholder="e.g. Discover our upcoming and past Agile meetups, masterclasses, and executive roundtables."
              />
            </Field>
          </Card>

          {saveButton}
        </div>
      )}

      {tab === "sections" && (
        <div className="space-y-6">
          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">Events Explorer Section</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Section Heading">
                <Input
                  value={str(explorer, "title")}
                  onChange={(e) => patchExplorer({ title: e.target.value })}
                  placeholder="All Events & Gatherings"
                />
              </Field>
              <Field label="Categories Sidebar Heading">
                <Input
                  value={str(explorer, "topicsHeading")}
                  onChange={(e) => patchExplorer({ topicsHeading: e.target.value })}
                  placeholder="Event Categories"
                />
              </Field>
            </div>
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">Discover Courses Strip</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Strip Title">
                <Input
                  value={str(courses, "title")}
                  onChange={(e) => patchCourses({ title: e.target.value })}
                  placeholder="Discover Our Certification Courses"
                />
              </Field>
              <Field label="Strip Subtitle">
                <Input
                  value={str(courses, "subtitle")}
                  onChange={(e) => patchCourses({ subtitle: e.target.value })}
                  placeholder="Explore global Agile, Scrum, and Leadership programs..."
                />
              </Field>
            </div>
          </Card>

          {saveButton}
        </div>
      )}

      {tab === "form" && (
        <div className="space-y-6">
          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Form Section — Left Content & Stats
            </h3>
            <p className="text-xs text-slate-500">
              Heading, description, and interactive stats with icons beside the enquiry form on /events-gallery.
            </p>
            <div className="space-y-4">
              <Field label="Left Heading">
                <Input
                  value={str(lead, "title") || str(lead, "heading")}
                  onChange={(e) => patchLead({ title: e.target.value, heading: e.target.value })}
                  placeholder="Interested in Hosting or Attending an Event?"
                />
              </Field>
              <Field label="Left Subtitle / Description">
                <Input
                  value={str(lead, "subtitle") || str(lead, "description")}
                  onChange={(e) => patchLead({ subtitle: e.target.value, description: e.target.value })}
                  placeholder="Connect with our events team for custom corporate workshops, speaking engagements, and community meetups."
                />
              </Field>
              <LeadStatsEditor
                value={Array.isArray(lead.stats) ? lead.stats : []}
                onChange={(next) => patchLead({ stats: next })}
                disabled={!canManage}
              />
            </div>
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Form Fields (Right Side of Section)
            </h3>
            <p className="text-xs text-slate-500">
              Titles and labels shown on the inquiry form on the main events gallery page.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Form Title">
                <Input
                  value={str(leadForm, "title") || "Drop Your Inquiry"}
                  onChange={(e) => patchLeadForm({ title: e.target.value })}
                  placeholder="Drop Your Inquiry"
                />
              </Field>
              <Field label="Submit Button Label">
                <Input
                  value={str(leadForm, "submitLabel") || str(lead, "ctaLabel") || "Get In Touch"}
                  onChange={(e) => {
                    patchLeadForm({ submitLabel: e.target.value });
                    patchLead({ ctaLabel: e.target.value });
                  }}
                  placeholder="Get In Touch"
                />
              </Field>
              <Field label="Form Subtitle" className="sm:col-span-2">
                <Input
                  value={str(leadForm, "subtitle") || "We respond within 1 business day with all details."}
                  onChange={(e) => patchLeadForm({ subtitle: e.target.value })}
                  placeholder="We respond within 1 business day with all details."
                />
              </Field>
            </div>
          </Card>

          <Card className="space-y-4 p-5 sm:p-6">
            <h3 className="font-heading text-base font-bold text-slate-900">
              Shared Inner Event Inquiry Form Copy
            </h3>
            <p className="text-xs text-slate-500">
              Default heading and text on the sidebar inquiry card across all inner event pages.
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Form Heading">
                <Input
                  value={str(inq, "heading")}
                  onChange={(e) => patchInquiry({ heading: e.target.value })}
                  placeholder="Inquire About This Event"
                />
              </Field>
              <Field label="Submit Button Label">
                <Input
                  value={str(inq, "submitButton")}
                  onChange={(e) => patchInquiry({ submitButton: e.target.value })}
                  placeholder="Send Inquiry"
                />
              </Field>
              <Field label="Form Subheading" className="sm:col-span-2">
                <Input
                  value={str(inq, "subheading")}
                  onChange={(e) => patchInquiry({ subheading: e.target.value })}
                  placeholder="Need more details, group passes, or want to invite our speakers?"
                />
              </Field>
            </div>
          </Card>

          {saveButton}
        </div>
      )}

      {tab === "seo" && (
        <div className="w-full space-y-4">
          <SeoPanel
            entityType="EventsGalleryPage"
            entityId={page.id}
            pageHint="These settings power the main /events-gallery listing page."
          />
        </div>
      )}
    </div>
  );
}
