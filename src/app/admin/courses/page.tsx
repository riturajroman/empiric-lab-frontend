"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Copy, Eye } from "lucide-react";
import { ContentListShell } from "@/components/admin/ContentListShell";
import { ContentActions } from "@/components/admin/ContentActions";
import { Button, Select, StatusBadge, Th, Td, Tr } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import {
  adminCourses,
  adminCategories,
  type AdminCourse,
  type AdminCategory,
} from "@/lib/admin-api";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

export default function AdminCoursesPage() {
  const router = useRouter();
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [duplicatingId, setDuplicatingId] = useState<string | null>(null);

  useEffect(() => {
    adminCategories
      .list({ page: 1, pageSize: 200 })
      .then((res) => setCategories(res.items))
      .catch(() => {});
  }, []);

  async function handleDuplicate(course: AdminCourse) {
    setDuplicatingId(course.id);
    try {
      const duplicated = await adminCourses.duplicate(course.id);
      toast.success(`Duplicated "${course.title}" as draft.`);
      router.push(`/admin/courses/${duplicated.id}`);
    } catch (err) {
      toast.error(errorMessage(err, "Failed to duplicate course"));
    } finally {
      setDuplicatingId(null);
    }
  }

  return (
    <ContentListShell<AdminCourse>
      title="Courses"
      description="Every course offered, grouped under a category."
      newHref={canManage ? "/admin/courses/new" : undefined}
      client={{
        list: (params) =>
          adminCourses.list({
            ...params,
            categoryId: categoryId || undefined,
          } as never),
      }}
      colSpan={6}
      reloadKey={categoryId}
      extraFilters={
        <Select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="w-full sm:w-48"
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      }
      columns={
        <>
          <Th>Title</Th>
          <Th>Category</Th>
          <Th>Price</Th>
          <Th>Status</Th>
          <Th>Updated</Th>
          <Th className="text-right">Actions</Th>
        </>
      }
      renderRow={(item, helpers) => (
        <Tr key={item.id}>
          <Td className="font-semibold text-slate-900">
            <Link
              href={`/admin/courses/${item.id}`}
              className="hover:text-primary-700 hover:underline"
            >
              {item.title}
            </Link>
            <p className="text-xs font-normal text-slate-400">
              {item.slug ? `/${item.slug}` : "— (Draft, no slug yet)"}
            </p>
          </Td>
          <Td className="text-slate-500">
            {categories.find((c) => c.id === item.categoryId)?.name ?? "—"}
          </Td>
          <Td className="text-slate-600">
            {item.price ? `₹${item.price}` : "—"}
          </Td>
          <Td>
            <StatusBadge status={item.status} />
          </Td>
          <Td className="whitespace-nowrap text-xs text-slate-500">
            {new Date(item.updatedAt).toLocaleDateString()}
          </Td>
          <Td className="text-right">
            <div className="flex items-center justify-end gap-1.5">
              <Link
                href={`/admin/courses/${item.id}/preview`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-primary-700 transition"
                title="Preview Course"
              >
                <Eye className="size-3.5" />
                <span>Preview</span>
              </Link>
              {canManage && item.status === "PUBLISHED" && !item.deletedAt && (
                <Button
                  variant="ghost"
                  loading={duplicatingId === item.id}
                  disabled={Boolean(duplicatingId)}
                  onClick={() => handleDuplicate(item)}
                  className="inline-flex items-center gap-1 text-xs text-slate-700 hover:text-primary-700 py-1! px-2!"
                  title="Duplicate Course"
                >
                  <Copy className="size-3.5" />
                  <span>Duplicate</span>
                </Button>
              )}
              <ContentActions
                item={item}
                client={adminCourses}
                canManage={canManage}
                onChange={helpers.replace}
                onDeleted={() => helpers.remove(item.id)}
              />
            </div>
          </Td>
        </Tr>
      )}
    />
  );
}
