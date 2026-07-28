"use client";

import Link from "next/link";
import { useState } from "react";
import { ContentListShell } from "@/components/admin/ContentListShell";
import { ContentActions } from "@/components/admin/ContentActions";
import { StatusBadge, Th, Td, Tr } from "@/components/admin/ui";
import { adminResources, type AdminResourceItem, type ResourceTypeKey } from "@/lib/admin-api";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

const TYPES: { key: ResourceTypeKey; label: string; titleField: string }[] = [
  { key: "reference-books", label: "Reference Books", titleField: "title" },
  { key: "interview-questions", label: "Interview Questions", titleField: "title" },
  { key: "practice-exams", label: "Practice Exams", titleField: "title" },
  { key: "webinars", label: "Webinars", titleField: "title" },
  { key: "meetups", label: "Meetups", titleField: "title" },
  { key: "placements", label: "Placement Stories", titleField: "name" },
];

export default function AdminResourcesPage() {
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [type, setType] = useState<ResourceTypeKey>("reference-books");
  const client = adminResources(type);
  const activeType = TYPES.find((t) => t.key === type)!;

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-2">
        {TYPES.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setType(t.key)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              type === t.key ? "bg-primary-700 text-white" : "bg-white text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <ContentListShell<AdminResourceItem>
        title={activeType.label}
        reloadKey={type}
        newHref={canManage ? `/admin/resources/${type}/new` : undefined}
        client={client}
        colSpan={4}
        columns={
          <>
            <Th>Title</Th>
            <Th>Status</Th>
            <Th>Updated</Th>
            <Th className="text-right">Actions</Th>
          </>
        }
        renderRow={(item, helpers) => (
          <Tr key={item.id}>
            <Td className="font-semibold text-slate-900">
              <Link href={`/admin/resources/${type}/${item.id}`} className="hover:text-primary-700 hover:underline">
                {(item[activeType.titleField] as string) ?? item.title ?? item.name}
              </Link>
              <p className="text-xs font-normal text-slate-400">/{item.slug}</p>
            </Td>
            <Td>
              <StatusBadge status={item.status} />
            </Td>
            <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(item.updatedAt).toLocaleDateString()}</Td>
            <Td className="text-right">
              <ContentActions item={item} client={client} canManage={canManage} onChange={helpers.replace} onDeleted={() => helpers.remove(item.id)} />
            </Td>
          </Tr>
        )}
      />
    </div>
  );
}
