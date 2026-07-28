"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, RotateCcw } from "lucide-react";
import { adminHome, type AdminHomeHero, type AdminHomeWhoWeAre, type ContentStatus } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner, Textarea } from "@/components/admin/ui";
import { JsonField } from "@/components/admin/JsonField";
import { MediaPickerField } from "@/components/admin/MediaPickerField";
import { SeoPanel } from "@/components/admin/SeoPanel";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

type TabKey = "hero" | "who-we-are" | "client-logos" | "stats" | "team" | "experts" | "testimonials" | "training-partners";

const TABS: { key: TabKey; label: string }[] = [
  { key: "hero", label: "Hero" },
  { key: "who-we-are", label: "Who We Are" },
  { key: "client-logos", label: "Client Logos" },
  { key: "stats", label: "Stats" },
  { key: "team", label: "Team" },
  { key: "experts", label: "Experts" },
  { key: "testimonials", label: "Testimonials" },
  { key: "training-partners", label: "Training Partners" },
];

export default function AdminHomePage() {
  const [tab, setTab] = useState<TabKey>("hero");

  return (
    <div>
      <PageHeader title="Home Page" description="Every section of the homepage — hero, who-we-are, and the client/team/testimonial rails." />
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

      {tab === "hero" ? <HeroEditor /> : null}
      {tab === "who-we-are" ? <WhoWeAreEditor /> : null}
      {tab === "client-logos" ? <CollectionEditor key="client-logos" collection="client-logos" title="Client Logos" fields={CLIENT_LOGO_FIELDS} titleKey="name" /> : null}
      {tab === "stats" ? <CollectionEditor key="stats" collection="stats" title="Stats" fields={STAT_FIELDS} titleKey="label" /> : null}
      {tab === "team" ? <CollectionEditor key="team" collection="team" title="Team" fields={PERSON_FIELDS} titleKey="name" /> : null}
      {tab === "experts" ? <CollectionEditor key="experts" collection="experts" title="Experts" fields={PERSON_FIELDS} titleKey="name" /> : null}
      {tab === "testimonials" ? <CollectionEditor key="testimonials" collection="testimonials" title="Testimonials" fields={TESTIMONIAL_FIELDS} titleKey="name" /> : null}
      {tab === "training-partners" ? (
        <CollectionEditor key="training-partners" collection="training-partners" title="Training Partners" fields={PARTNER_FIELDS} titleKey="name" />
      ) : null}
    </div>
  );
}

function HeroEditor() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [hero, setHero] = useState<AdminHomeHero | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminHome
      .getHero()
      .then((data) => !cancelled && setHero(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load hero section.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave() {
    if (!hero) return;
    setSaving(true);
    try {
      const updated = await adminHome.updateHero(hero.id, { ...hero, version: hero.version });
      setHero(updated);
      toast.success("Saved.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !hero) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Eyebrow">
              <Input value={(hero.eyebrow as string) ?? ""} onChange={(e) => setHero({ ...hero, eyebrow: e.target.value })} disabled={!canManage} />
            </Field>
            <Field label="Status">
              <Select value={(hero.status as ContentStatus) ?? "PUBLISHED"} onChange={(e) => setHero({ ...hero, status: e.target.value as ContentStatus })} disabled={!canManage}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </Select>
            </Field>
            <Field label="Heading" className="sm:col-span-2">
              <Input value={(hero.heading as string) ?? ""} onChange={(e) => setHero({ ...hero, heading: e.target.value })} disabled={!canManage} />
            </Field>
            <Field label="Subtext" className="sm:col-span-2">
              <Textarea value={(hero.subtext as string) ?? ""} onChange={(e) => setHero({ ...hero, subtext: e.target.value })} disabled={!canManage} />
            </Field>
            <Field label="CTA label">
              <Input value={(hero.ctaLabel as string) ?? ""} onChange={(e) => setHero({ ...hero, ctaLabel: e.target.value })} disabled={!canManage} />
            </Field>
            <Field label="CTA link">
              <Input value={(hero.ctaHref as string) ?? ""} onChange={(e) => setHero({ ...hero, ctaHref: e.target.value })} disabled={!canManage} />
            </Field>
            <Field label="Trusted-by label">
              <Input value={(hero.trustedLabel as string) ?? ""} onChange={(e) => setHero({ ...hero, trustedLabel: e.target.value })} disabled={!canManage} />
            </Field>
            <JsonField
              label="Trusted avatars (JSON)"
              hint='e.g. [{"mediaId":"..."}]'
              value={hero.trustedAvatarsJson}
              onChange={(v) => setHero({ ...hero, trustedAvatarsJson: v })}
            />
            <JsonField label="Stats (JSON)" hint='e.g. [{"value":"10k+","label":"Learners"}]' value={hero.statsJson} onChange={(v) => setHero({ ...hero, statsJson: v })} />
          </div>
        </Card>
        {canManage ? (
          <Button loading={saving} onClick={handleSave}>
            Save changes
          </Button>
        ) : null}
      </div>
      <div className="space-y-6">
        <SeoPanel entityType="HomeHero" entityId={hero.id} />
      </div>
    </div>
  );
}

function WhoWeAreEditor() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [data, setData] = useState<AdminHomeWhoWeAre | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminHome
      .getWhoWeAre()
      .then((res) => !cancelled && setData(res))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load section.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave() {
    if (!data) return;
    setSaving(true);
    try {
      const updated = await adminHome.updateWhoWeAre(data.id, { ...data, version: data.version });
      setData(updated);
      toast.success("Saved.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading || !data) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <Card>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Eyebrow">
              <Input value={(data.eyebrow as string) ?? ""} onChange={(e) => setData({ ...data, eyebrow: e.target.value })} disabled={!canManage} />
            </Field>
            <Field label="Status">
              <Select value={(data.status as ContentStatus) ?? "PUBLISHED"} onChange={(e) => setData({ ...data, status: e.target.value as ContentStatus })} disabled={!canManage}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </Select>
            </Field>
            <Field label="Heading" className="sm:col-span-2">
              <Input value={(data.heading as string) ?? ""} onChange={(e) => setData({ ...data, heading: e.target.value })} disabled={!canManage} />
            </Field>
            <JsonField label="Paragraphs (JSON array of strings)" value={data.paragraphsJson} onChange={(v) => setData({ ...data, paragraphsJson: v })} />
            <Field label="Features heading">
              <Input value={(data.featuresHeading as string) ?? ""} onChange={(e) => setData({ ...data, featuresHeading: e.target.value })} disabled={!canManage} />
            </Field>
            <JsonField label="Features (JSON)" hint='e.g. [{"title":"...","description":"..."}]' value={data.featuresJson} onChange={(v) => setData({ ...data, featuresJson: v })} />
            <Field label="CTA label">
              <Input value={(data.ctaLabel as string) ?? ""} onChange={(e) => setData({ ...data, ctaLabel: e.target.value })} disabled={!canManage} />
            </Field>
            <Field label="CTA link">
              <Input value={(data.ctaHref as string) ?? ""} onChange={(e) => setData({ ...data, ctaHref: e.target.value })} disabled={!canManage} />
            </Field>
            <MediaPickerField
              label="Primary image"
              value={data.primaryImageId ? { id: data.primaryImageId as string, url: "" } : null}
              onChange={(asset) => setData({ ...data, primaryImageId: asset?.id ?? null })}
            />
            <MediaPickerField
              label="Secondary image"
              value={data.secondaryImageId ? { id: data.secondaryImageId as string, url: "" } : null}
              onChange={(asset) => setData({ ...data, secondaryImageId: asset?.id ?? null })}
            />
          </div>
        </Card>
        {canManage ? (
          <Button loading={saving} onClick={handleSave}>
            Save changes
          </Button>
        ) : null}
      </div>
      <div className="space-y-6">
        <SeoPanel entityType="HomeWhoWeAre" entityId={data.id} />
      </div>
    </div>
  );
}

// ---- Generic collection editor (client-logos, stats, team, experts, testimonials, training-partners) ----

type CollectionFieldConfig =
  | { key: string; label: string; kind: "text" | "number"; hint?: string; span?: 1 | 2 }
  | { key: string; label: string; kind: "textarea"; hint?: string; span?: 1 | 2 }
  | { key: string; label: string; kind: "media"; span?: 1 | 2 }
  | { key: string; label: string; kind: "json"; hint?: string; span?: 1 | 2 };

type CollectionItem = { id: string; order?: number; status?: ContentStatus; deletedAt?: string | null } & Record<string, unknown>;

const CLIENT_LOGO_FIELDS: CollectionFieldConfig[] = [{ key: "mediaId", label: "Logo", kind: "media", span: 2 }];

const STAT_FIELDS: CollectionFieldConfig[] = [
  { key: "value", label: "Value", kind: "text", hint: "e.g. 10,000+" },
  { key: "icon", label: "Icon name", kind: "text" },
  { key: "variant", label: "Variant", kind: "text" },
];

const PERSON_FIELDS: CollectionFieldConfig[] = [
  { key: "photoMediaId", label: "Photo", kind: "media", span: 2 },
  { key: "currentRole", label: "Current role", kind: "text" },
  { key: "qualification", label: "Qualification", kind: "text" },
  { key: "experience", label: "Experience", kind: "text" },
  { key: "linkedInUrl", label: "LinkedIn URL", kind: "text" },
  { key: "workedWithLabel", label: "Worked-with label", kind: "text" },
  { key: "about", label: "About", kind: "textarea", span: 2 },
  { key: "expertiseJson", label: "Expertise (JSON array)", kind: "json" },
  { key: "companiesJson", label: "Companies (JSON array)", kind: "json" },
];

const TESTIMONIAL_FIELDS: CollectionFieldConfig[] = [
  { key: "quote", label: "Quote", kind: "textarea", span: 2 },
  { key: "role", label: "Role", kind: "text" },
  { key: "linkedinHref", label: "LinkedIn URL", kind: "text" },
  { key: "avatarMediaId", label: "Avatar", kind: "media", span: 2 },
];

const PARTNER_FIELDS: CollectionFieldConfig[] = [{ key: "logoMediaId", label: "Logo", kind: "media", span: 2 }];

function CollectionEditor({
  collection,
  title,
  fields,
  titleKey,
}: {
  collection: string;
  title: string;
  fields: CollectionFieldConfig[];
  titleKey: string;
}) {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showTrash, setShowTrash] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminHome
      .listCollection<CollectionItem>(collection)
      .then((res) => !cancelled && setItems(res.items))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection]);

  async function handleAdd() {
    setCreating(true);
    try {
      const created = await adminHome.createCollectionItem<CollectionItem>(collection, { [titleKey]: "New item", order: items.length });
      setItems((prev) => [...prev, created]);
      toast.success("Added.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCreating(false);
    }
  }

  async function handleUpdate(id: string, data: Partial<CollectionItem>) {
    try {
      const updated = await adminHome.updateCollectionItem<CollectionItem>(collection, id, data);
      setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function handleDelete(id: string) {
    try {
      await adminHome.softDeleteCollectionItem(collection, id);
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, deletedAt: new Date().toISOString() } : i)));
      toast.success("Moved to trash.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function handleRestore(id: string) {
    try {
      await adminHome.restoreCollectionItem(collection, id);
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, deletedAt: null } : i)));
      toast.success("Restored.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function handlePermanentDelete(id: string) {
    try {
      await adminHome.permanentDeleteCollectionItem(collection, id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      toast.success("Deleted forever.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  const visibleItems = items.filter((i) => (showTrash ? i.deletedAt : !i.deletedAt));

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={showTrash} onChange={(e) => setShowTrash(e.target.checked)} className="size-4 cursor-pointer rounded border-slate-300 text-primary-700" />
          Show trash
        </label>
        {canManage && !showTrash ? (
          <Button variant="secondary" loading={creating} onClick={handleAdd}>
            <Plus className="size-4" /> Add {title.toLowerCase()}
          </Button>
        ) : null}
      </div>

      <div className="space-y-4">
        {visibleItems.length === 0 ? <p className="text-sm text-slate-400">Nothing here.</p> : null}
        {visibleItems.map((item) => (
          <Card key={item.id}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label={titleKey === "name" ? "Name" : titleKey === "label" ? "Label" : "Quote"} required className="sm:col-span-2">
                <Input value={(item[titleKey] as string) ?? ""} onChange={(e) => handleUpdate(item.id, { [titleKey]: e.target.value })} disabled={!canManage} />
              </Field>
              <Field label="Order">
                <Input type="number" value={item.order ?? 0} onChange={(e) => handleUpdate(item.id, { order: Number(e.target.value) })} disabled={!canManage} />
              </Field>
              <Field label="Status">
                <Select value={item.status ?? "PUBLISHED"} onChange={(e) => handleUpdate(item.id, { status: e.target.value as ContentStatus })} disabled={!canManage}>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </Select>
              </Field>
              {fields.map((field) => {
                const spanClass = field.span === 2 ? "sm:col-span-2" : "";
                if (field.kind === "media") {
                  const mediaId = item[field.key] as string | null | undefined;
                  return (
                    <div key={field.key} className={spanClass}>
                      <MediaPickerField label={field.label} value={mediaId ? { id: mediaId, url: "" } : null} onChange={(asset) => handleUpdate(item.id, { [field.key]: asset?.id ?? null })} />
                    </div>
                  );
                }
                if (field.kind === "json") {
                  return (
                    <div key={field.key} className={spanClass}>
                      <JsonField label={field.label} hint={field.hint} value={item[field.key]} onChange={(v) => handleUpdate(item.id, { [field.key]: v })} />
                    </div>
                  );
                }
                if (field.kind === "textarea") {
                  return (
                    <Field key={field.key} label={field.label} hint={field.hint} className={spanClass}>
                      <Textarea value={(item[field.key] as string) ?? ""} onChange={(e) => handleUpdate(item.id, { [field.key]: e.target.value })} disabled={!canManage} />
                    </Field>
                  );
                }
                return (
                  <Field key={field.key} label={field.label} hint={field.hint} className={spanClass}>
                    <Input
                      type={field.kind === "number" ? "number" : "text"}
                      value={(item[field.key] as string | number) ?? ""}
                      onChange={(e) => handleUpdate(item.id, { [field.key]: field.kind === "number" ? Number(e.target.value) : e.target.value })}
                      disabled={!canManage}
                    />
                  </Field>
                );
              })}
            </div>
            {canManage ? (
              <div className="mt-4 border-t border-slate-100 pt-3">
                {item.deletedAt ? (
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => handleRestore(item.id)}>
                      <RotateCcw className="size-3.5" /> Restore
                    </Button>
                    <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => handlePermanentDelete(item.id)}>
                      <Trash2 className="size-3.5" /> Delete forever
                    </Button>
                  </div>
                ) : (
                  <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => handleDelete(item.id)}>
                    <Trash2 className="size-3.5" /> Delete
                  </Button>
                )}
              </div>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}
