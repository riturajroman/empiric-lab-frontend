"use client";

import Link from "next/link";
import { ContentListShell } from "@/components/admin/ContentListShell";
import { ContentActions } from "@/components/admin/ContentActions";
import { StatusBadge, Th, Td, Tr, LinkButton } from "@/components/admin/ui";
import { adminEventsGallery, type AdminEventItem } from "@/lib/admin-api";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

export default function AdminEventsGalleryPage() {
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";

  return (
    <ContentListShell<AdminEventItem>
      title="Events Gallery"
      description="Events, meetups, masterclasses, and conferences for the EmpiricLab events gallery."
      newHref={canManage ? "/admin/events-gallery/new" : undefined}
      client={adminEventsGallery}
      colSpan={7}
      extraFilters={
        <>
          <LinkButton
            href="/admin/events-gallery/page-settings"
            variant="secondary"
          >
            Page Settings
          </LinkButton>
          <LinkButton
            href="/admin/events-gallery/categories"
            variant="secondary"
          >
            Categories
          </LinkButton>
        </>
      }
      columns={
        <>
          <Th>Title</Th>
          <Th>Category</Th>
          <Th>Event Date</Th>
          <Th>Location</Th>
          <Th>Status</Th>
          <Th>Updated</Th>
          <Th className="text-right">Actions</Th>
        </>
      }
      renderRow={(item, helpers) => (
        <Tr key={item.id}>
          <Td className="font-semibold text-slate-900">
            <Link
              href={`/admin/events-gallery/${item.id}`}
              className="hover:text-primary-700 hover:underline"
            >
              {item.title}
            </Link>
            <p className="text-xs font-normal text-slate-400">/{item.slug}</p>
          </Td>
          <Td className="text-slate-600 text-xs">
            {item.category?.label || "—"}
          </Td>
          <Td className="text-slate-600 text-xs whitespace-nowrap">
            {item.eventDate
              ? new Date(item.eventDate).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })
              : "—"}
          </Td>
          <Td className="text-slate-500 text-xs max-w-xs truncate">
            {item.location || "—"}
          </Td>
          <Td>
            <StatusBadge status={item.status} />
          </Td>
          <Td className="whitespace-nowrap text-xs text-slate-500">
            {new Date(item.updatedAt).toLocaleDateString()}
          </Td>
          <Td className="text-right">
            <ContentActions
              item={item}
              client={adminEventsGallery}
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
