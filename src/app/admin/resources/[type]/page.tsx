"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ContentListShell } from "@/components/admin/ContentListShell";
import { ContentActions } from "@/components/admin/ContentActions";
import {
  StatusBadge,
  Th,
  Td,
  Tr,
  LinkButton,
  Button,
} from "@/components/admin/ui";
import {
  adminResources,
  type AdminResourceItem,
  type ResourceTypeKey,
} from "@/lib/admin-api";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { bustCmsCache } from "@/lib/cms-revalidate";
import { Ban } from "lucide-react";
import Link from "next/link";

const LABELS: Record<ResourceTypeKey, string> = {
  "free-ebooks": "Free E-Books",
  "reference-books": "Reference Books",
  "free-tools-and-techniques": "Free Tools & Techniques",
  "interview-questions": "Interview Questions",
  "practice-exams": "Practice Exams",
  webinars: "Webinars",
  meetups: "Meetups",
  placements: "Placement Stories",
  podcasts: "Podcasts",
};

const TITLE_FIELD: Record<ResourceTypeKey, string> = {
  "free-ebooks": "title",
  "reference-books": "title",
  "free-tools-and-techniques": "title",
  "interview-questions": "title",
  "practice-exams": "title",
  webinars: "title",
  meetups: "title",
  placements: "name",
  podcasts: "title",
};

const VALID_TYPES = new Set<string>(Object.keys(LABELS));

export default function AdminResourceTypeListPage() {
  const params = useParams<{ type: string }>();
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const type = params.type as ResourceTypeKey;

  const [cancelTarget, setCancelTarget] = useState<{
    item: AdminResourceItem;
    replace: (item: AdminResourceItem) => void;
  } | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const [currentTime] = useState(() => Date.now());

  // Placements + Meetups are single-page CMS — no separate item lists.
  useEffect(() => {
    if (type === "placements") {
      router.replace("/admin/resources/placements/page-settings");
    } else if (type === "meetups") {
      router.replace("/admin/resources/meetups/page-settings");
    }
  }, [type, router]);

  if (!VALID_TYPES.has(type)) {
    return <p className="text-sm text-slate-500">Unknown resource type.</p>;
  }

  if (type === "placements" || type === "meetups") {
    return (
      <p className="py-10 text-center text-sm text-slate-500">
        Redirecting to {type === "meetups" ? "meetups" : "placements"} page
        settings…
      </p>
    );
  }

  const client = adminResources(type);
  const titleField = TITLE_FIELD[type];

  const hasCategoryColumn =
    type === "free-ebooks" ||
    type === "reference-books" ||
    type === "free-tools-and-techniques" ||
    type === "interview-questions" ||
    type === "practice-exams" ||
    type === "podcasts";
  const descriptionByType: Partial<Record<ResourceTypeKey, string>> = {
    "free-ebooks":
      "Ebooks for the public free e-books page — cover, PDF, category, and SEO.",
    "reference-books":
      "Reference books and reading guides — cover, PDF, category, and SEO.",
    "free-tools-and-techniques":
      "Tools and techniques for the public free tools page — cover, PDF, category, and SEO.",
    "interview-questions":
      "Interview question guides — category, icon, intro/description copy, and the Q&A bank.",
    "practice-exams":
      "Practice exams — category, icon, overview/format/FAQ copy, and the practice series bank.",
    webinars: "Upcoming webinar sessions shown on /resources/webinars.",
    podcasts: "Podcast episodes (audio/video) — cover, audio/video file or embed, category, and SEO.",
  };

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await adminResources("webinars").cancelWebinar(cancelTarget.item.id);
      cancelTarget.replace({ ...cancelTarget.item, status: "ARCHIVED" });
      bustCmsCache();
      toast.success("Webinar cancelled and cancellation notification sent.");
      setCancelTarget(null);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCancelling(false);
    }
  }

  return (
    <>
      <ContentListShell<AdminResourceItem>
        title={LABELS[type]}
        description={descriptionByType[type]}
        newHref={canManage ? `/admin/resources/${type}/new` : undefined}
        client={client}
        colSpan={hasCategoryColumn ? 5 : 4}
        extraFilters={
          type === "free-ebooks" ? (
            <>
              <LinkButton
                href="/admin/resources/free-ebooks/page-settings"
                variant="secondary"
              >
                Page Settings
              </LinkButton>
              <LinkButton
                href="/admin/resources/free-ebooks/categories"
                variant="secondary"
              >
                Categories
              </LinkButton>
            </>
          ) : type === "reference-books" ? (
            <>
              <LinkButton
                href="/admin/resources/reference-books/page-settings"
                variant="secondary"
              >
                Page Settings
              </LinkButton>
              <LinkButton
                href="/admin/resources/reference-books/categories"
                variant="secondary"
              >
                Categories
              </LinkButton>
            </>
          ) : type === "free-tools-and-techniques" ? (
            <>
              <LinkButton
                href="/admin/resources/free-tools-and-techniques/page-settings"
                variant="secondary"
              >
                Page Settings
              </LinkButton>
              <LinkButton
                href="/admin/resources/free-tools-and-techniques/categories"
                variant="secondary"
              >
                Categories
              </LinkButton>
            </>
          ) : type === "interview-questions" ? (
            <>
              <LinkButton
                href="/admin/resources/interview-questions/page-settings"
                variant="secondary"
              >
                Page Settings
              </LinkButton>
              <LinkButton
                href="/admin/resources/interview-questions/categories"
                variant="secondary"
              >
                Categories
              </LinkButton>
            </>
          ) : type === "practice-exams" ? (
            <>
              <LinkButton
                href="/admin/resources/practice-exams/page-settings"
                variant="secondary"
              >
                Page Settings
              </LinkButton>
              <LinkButton
                href="/admin/resources/practice-exams/categories"
                variant="secondary"
              >
                Categories
              </LinkButton>
            </>
          ) : type === "podcasts" ? (
            <>
              <LinkButton
                href="/admin/resources/podcasts/page-settings"
                variant="secondary"
              >
                Page Settings
              </LinkButton>
              <LinkButton
                href="/admin/resources/podcasts/categories"
                variant="secondary"
              >
                Categories
              </LinkButton>
            </>
          ) : type === "webinars" ? (
            <LinkButton
              href="/admin/resources/webinars/page-settings"
              variant="secondary"
            >
              Page Settings
            </LinkButton>
          ) : undefined
        }
        columns={
          <>
            <Th>Title</Th>
            {hasCategoryColumn ? <Th>Category</Th> : null}
            <Th>Status</Th>
            <Th>Updated</Th>
            <Th className="text-right">Actions</Th>
          </>
        }
        renderRow={(item, helpers) => (
          <Tr key={item.id}>
            <Td className="font-semibold text-slate-900">
              <Link
                href={`/admin/resources/${type}/${item.id}`}
                className="hover:text-primary-700 hover:underline"
              >
                {(item[titleField] as string) ?? item.title ?? item.name}
              </Link>
              <p className="text-xs font-normal text-slate-400">/{item.slug}</p>
            </Td>
            {hasCategoryColumn ? (
              <Td className="text-slate-600">
                {(item.category as { label?: string } | null | undefined)
                  ?.label ??
                  (item.categoryLabel as string) ??
                  "—"}
              </Td>
            ) : null}
            <Td>
              <StatusBadge
                status={
                  type === "webinars" && item.status === "ARCHIVED"
                    ? item.isCancelled
                      ? "CANCELLED"
                      : item.scheduledAt &&
                          new Date(item.scheduledAt as string).getTime() <
                            currentTime
                        ? "ENDED"
                        : "ARCHIVED"
                    : item.status
                }
              />
            </Td>
            <Td className="whitespace-nowrap text-xs text-slate-500">
              {new Date(item.updatedAt).toLocaleDateString()}
            </Td>
            <Td className="text-right">
              <div className="inline-flex items-center justify-end gap-2">
                {type === "webinars" &&
                item.status !== "ARCHIVED" &&
                !item.deletedAt &&
                canManage ? (
                  <Button
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50 hover:text-red-700"
                    onClick={() =>
                      setCancelTarget({ item, replace: helpers.replace })
                    }
                  >
                    <Ban className="size-3.5" /> Cancel Webinar
                  </Button>
                ) : null}
                <ContentActions
                  item={item}
                  client={client}
                  canManage={canManage}
                  onChange={helpers.replace}
                  onDeleted={() => helpers.remove(item.id)}
                />
              </div>
            </Td>
          </Tr>
        )}
      />

      {cancelTarget ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="font-heading text-lg font-bold text-slate-900">
              Cancel Webinar?
            </h3>
            <p className="mt-1 font-semibold text-slate-800">
              {(cancelTarget.item[titleField] as string) ||
                cancelTarget.item.title}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Are you sure you want to cancel this webinar? An automatic
              cancellation email will be immediately sent to all registered
              participants informing them that the webinar is cancelled due to
              unforeseen circumstances and will be rescheduled.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="secondary"
                onClick={() => setCancelTarget(null)}
                disabled={cancelling}
              >
                Never mind
              </Button>
              <Button
                variant="danger"
                loading={cancelling}
                onClick={handleConfirmCancel}
              >
                Confirm & Cancel Webinar
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
