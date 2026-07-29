"use client";

import Link from "next/link";
import { ContentListShell } from "@/components/admin/ContentListShell";
import { ContentActions } from "@/components/admin/ContentActions";
import { StatusBadge, Th, Td, Tr, LinkButton } from "@/components/admin/ui";
import { adminBlog, type AdminBlogPost } from "@/lib/admin-api";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

export default function AdminBlogPage() {
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  return (
    <ContentListShell<AdminBlogPost>
      title="Blog"
      description="Posts, authors, and topics for the EmpiricLab blog."
      newHref={canManage ? "/admin/blog/new" : undefined}
      client={adminBlog}
      colSpan={5}
      extraFilters={
        <>
          <LinkButton href="/admin/blog/page-settings" variant="secondary">
            Page Settings
          </LinkButton>
          <LinkButton href="/admin/blog/authors" variant="secondary">
            Authors &amp; Topics
          </LinkButton>
        </>
      }
      columns={
        <>
          <Th>Title</Th>
          <Th>Read time</Th>
          <Th>Status</Th>
          <Th>Updated</Th>
          <Th className="text-right">Actions</Th>
        </>
      }
      renderRow={(item, helpers) => (
        <Tr key={item.id}>
          <Td className="font-semibold text-slate-900">
            <Link href={`/admin/blog/${item.id}`} className="hover:text-primary-700 hover:underline">
              {item.title}
            </Link>
            <p className="text-xs font-normal text-slate-400">/{item.slug}</p>
          </Td>
          <Td className="text-slate-500">{(item.readTime as string) || "—"}</Td>
          <Td>
            <StatusBadge status={item.status} />
          </Td>
          <Td className="whitespace-nowrap text-xs text-slate-500">{new Date(item.updatedAt).toLocaleDateString()}</Td>
          <Td className="text-right">
            <ContentActions item={item} client={adminBlog} canManage={canManage} onChange={helpers.replace} onDeleted={() => helpers.remove(item.id)} />
          </Td>
        </Tr>
      )}
    />
  );
}
