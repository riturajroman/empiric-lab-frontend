"use client";

import Link from "next/link";
import { ContentListShell } from "@/components/admin/ContentListShell";
import { ContentActions } from "@/components/admin/ContentActions";
import { StatusBadge, Th, Td, Tr } from "@/components/admin/ui";
import { adminCategories, type AdminCategory } from "@/lib/admin-api";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

function courseCount(item: AdminCategory): number {
  return Number(item.courseCount ?? item._count?.courses ?? 0) || 0;
}

export default function AdminCategoriesPage() {
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  return (
    <ContentListShell<AdminCategory>
      title="Course Categories"
      description="Top-level groupings that courses belong to. Delete is blocked while any courses are assigned."
      newHref={canManage ? "/admin/categories/new" : undefined}
      client={adminCategories}
      colSpan={6}
      columns={
        <>
          <Th>Name</Th>
          <Th>Slug</Th>
          <Th>Courses</Th>
          <Th>Status</Th>
          <Th>Updated</Th>
          <Th className="text-right">Actions</Th>
        </>
      }
      renderRow={(item, helpers) => {
        const count = courseCount(item);
        return (
          <Tr key={item.id}>
            <Td className="font-semibold text-slate-900">
              <Link href={`/admin/categories/${item.id}`} className="hover:text-primary-700 hover:underline">
                {item.name}
              </Link>
            </Td>
            <Td className="text-slate-500">{item.slug}</Td>
            <Td>
              <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                {count} {count === 1 ? "course" : "courses"}
              </span>
            </Td>
            <Td>
              <StatusBadge status={item.status} />
            </Td>
            <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(item.updatedAt).toLocaleDateString()}</Td>
            <Td className="text-right">
              <ContentActions
                item={item}
                client={adminCategories}
                canManage={canManage}
                onChange={helpers.replace}
                onDeleted={() => helpers.remove(item.id)}
                deleteBlockedReason={
                  count >= 1
                    ? `Cannot delete — ${count} course(s) still use this category. Move those courses to another category first.`
                    : null
                }
              />
            </Td>
          </Tr>
        );
      }}
    />
  );
}
