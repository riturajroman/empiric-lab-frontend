"use client";

import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { ContentListShell } from "@/components/admin/ContentListShell";
import { ContentActions } from "@/components/admin/ContentActions";
import { StatusBadge, Th, Td, Tr, LinkButton } from "@/components/admin/ui";
import { adminResources, type AdminResourceItem, type ResourceTypeKey } from "@/lib/admin-api";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import Link from "next/link";

const LABELS: Record<ResourceTypeKey, string> = {
  "reference-books": "Reference Books",
  "interview-questions": "Interview Questions",
  "practice-exams": "Practice Exams",
  webinars: "Webinars",
  meetups: "Meetups",
  placements: "Placement Stories",
};

const TITLE_FIELD: Record<ResourceTypeKey, string> = {
  "reference-books": "title",
  "interview-questions": "title",
  "practice-exams": "title",
  webinars: "title",
  meetups: "title",
  placements: "name",
};

const VALID_TYPES = new Set<string>(Object.keys(LABELS));

export default function AdminResourceTypeListPage() {
  const params = useParams<{ type: string }>();
  const router = useRouter();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const type = params.type as ResourceTypeKey;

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
        Redirecting to {type === "meetups" ? "meetups" : "placements"} page settings…
      </p>
    );
  }

  const client = adminResources(type);
  const titleField = TITLE_FIELD[type];

  return (
    <ContentListShell<AdminResourceItem>
      title={LABELS[type]}
      description={
        type === "reference-books"
          ? "Ebooks for the public reference books page — cover, PDF, category, and SEO."
          : undefined
      }
      newHref={canManage ? `/admin/resources/${type}/new` : undefined}
      client={client}
      colSpan={type === "reference-books" ? 5 : 4}
      extraFilters={
        type === "reference-books" ? (
          <>
            <LinkButton href="/admin/resources/reference-books/page-settings" variant="secondary">
              Page Settings
            </LinkButton>
            <LinkButton href="/admin/resources/reference-books/categories" variant="secondary">
              Categories
            </LinkButton>
          </>
        ) : undefined
      }
      columns={
        <>
          <Th>Title</Th>
          {type === "reference-books" ? <Th>Category</Th> : null}
          <Th>Status</Th>
          <Th>Updated</Th>
          <Th className="text-right">Actions</Th>
        </>
      }
      renderRow={(item, helpers) => (
        <Tr key={item.id}>
          <Td className="font-semibold text-slate-900">
            <Link href={`/admin/resources/${type}/${item.id}`} className="hover:text-primary-700 hover:underline">
              {(item[titleField] as string) ?? item.title ?? item.name}
            </Link>
            <p className="text-xs font-normal text-slate-400">/{item.slug}</p>
          </Td>
          {type === "reference-books" ? (
            <Td className="text-slate-600">
              {(item.category as { label?: string } | null | undefined)?.label ??
                (item.categoryLabel as string) ??
                "—"}
            </Td>
          ) : null}
          <Td>
            <StatusBadge status={item.status} />
          </Td>
          <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(item.updatedAt).toLocaleDateString()}</Td>
          <Td className="text-right">
            <ContentActions
              item={item}
              client={client}
              canManage={canManage}
              onChange={helpers.replace}
              onDeleted={() => helpers.remove(item.id)}
            />
          </Td>
        </Tr>
      )}
    />
  );
}
