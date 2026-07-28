"use client";

import Link from "next/link";
import { ContentListShell } from "@/components/admin/ContentListShell";
import { ContentActions } from "@/components/admin/ContentActions";
import { StatusBadge, Th, Td, Tr } from "@/components/admin/ui";
import { adminCategories, type AdminCategory } from "@/lib/admin-api";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

export default function AdminCategoriesPage() {
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  return (
    <ContentListShell<AdminCategory>
      title="Course Categories"
      description="Top-level groupings that courses belong to (e.g. Project Management, Data Science)."
      newHref={canManage ? "/admin/categories/new" : undefined}
      client={adminCategories}
      colSpan={5}
      columns={
        <>
          <Th>Name</Th>
          <Th>Slug</Th>
          <Th>Status</Th>
          <Th>Updated</Th>
          <Th className="text-right">Actions</Th>
        </>
      }
      renderRow={(item, helpers) => (
        <Tr key={item.id}>
          <Td className="font-semibold text-slate-900">
            <Link href={`/admin/categories/${item.id}`} className="hover:text-primary-700 hover:underline">
              {item.name}
            </Link>
          </Td>
          <Td className="text-slate-500">{item.slug}</Td>
          <Td>
            <StatusBadge status={item.status} />
          </Td>
          <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(item.updatedAt).toLocaleDateString()}</Td>
          <Td className="text-right">
            <ContentActions item={item} client={adminCategories} canManage={canManage} onChange={helpers.replace} onDeleted={() => helpers.remove(item.id)} />
          </Td>
        </Tr>
      )}
    />
  );
}
