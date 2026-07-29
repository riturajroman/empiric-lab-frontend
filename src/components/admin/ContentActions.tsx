"use client";

import { useState } from "react";
import { Archive, ArchiveRestore, RotateCcw, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useConfirm, ConfirmDialog } from "@/components/admin/ConfirmDialog";
import type { ContentStatus } from "@/lib/admin-api";
import { bustCmsCache } from "@/lib/cms-revalidate";

type LifecycleClient<T> = {
  publish: (id: string) => Promise<T>;
  archive: (id: string) => Promise<T>;
  softDelete: (id: string) => Promise<T>;
  restore: (id: string) => Promise<T>;
  permanentDelete: (id: string) => Promise<{ deleted: boolean }>;
};

/**
 * Draft → Published → Archived lifecycle + soft-delete/restore/permanent-delete
 * (plan Section 8B/7D), shared by every content module's list row and editor toolbar.
 */
export function ContentActions<T extends { status: ContentStatus; deletedAt?: string | null }>({
  item,
  client,
  onChange,
  onDeleted,
  canManage = true,
  size = "default",
  /** When set, soft/permanent delete is blocked and this message is shown as a toast warning. */
  deleteBlockedReason,
}: {
  item: T;
  client: LifecycleClient<T>;
  onChange: (updated: T) => void;
  onDeleted?: () => void;
  canManage?: boolean;
  size?: "default" | "compact";
  deleteBlockedReason?: string | null;
}) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const confirmDialog = useConfirm();
  const [permanentTarget, setPermanentTarget] = useState(false);

  const id = (item as unknown as { id: string }).id;
  const gap = size === "compact" ? "gap-1" : "gap-2";

  if (!canManage) return null;

  async function run(action: () => Promise<T>, successMessage: string) {
    setBusy(true);
    try {
      const updated = await action();
      onChange(updated);
      bustCmsCache();
      toast.success(successMessage);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function handleSoftDelete() {
    if (deleteBlockedReason) {
      toast.error(deleteBlockedReason);
      return;
    }
    setPermanentTarget(false);
    confirmDialog.ask(async () => {
      const updated = await client.softDelete(id);
      onChange(updated);
      bustCmsCache();
      toast.success("Moved to trash.");
    });
  }

  function handlePermanentDelete() {
    if (deleteBlockedReason) {
      toast.error(deleteBlockedReason);
      return;
    }
    setPermanentTarget(true);
    confirmDialog.ask(async () => {
      await client.permanentDelete(id);
      bustCmsCache();
      toast.success("Permanently deleted.");
      onDeleted?.();
    });
  }

  return (
    <>
      <div className={`flex items-center ${gap}`}>
        {item.deletedAt ? (
          <Button variant="ghost" loading={busy} onClick={() => run(() => client.restore(id), "Restored.")}>
            <RotateCcw className="size-3.5" /> Restore
          </Button>
        ) : (
          <>
            {item.status !== "PUBLISHED" ? (
              <Button variant="ghost" loading={busy} onClick={() => run(() => client.publish(id), "Published.")}>
                <Send className="size-3.5" /> Publish
              </Button>
            ) : null}
            {item.status !== "ARCHIVED" ? (
              <Button variant="ghost" loading={busy} onClick={() => run(() => client.archive(id), "Archived.")}>
                <Archive className="size-3.5" /> Archive
              </Button>
            ) : (
              <Button variant="ghost" loading={busy} onClick={() => run(() => client.publish(id), "Restored to published.")}>
                <ArchiveRestore className="size-3.5" /> Unarchive
              </Button>
            )}
          </>
        )}
        <Button
          variant="ghost"
          className={deleteBlockedReason ? "text-slate-400 hover:bg-slate-50" : "text-red-600 hover:bg-red-50"}
          title={deleteBlockedReason || undefined}
          onClick={item.deletedAt ? handlePermanentDelete : handleSoftDelete}
        >
          <Trash2 className="size-3.5" /> {item.deletedAt ? "Delete forever" : "Delete"}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmDialog.open}
        title={permanentTarget ? "Permanently delete this item?" : "Move to trash?"}
        description={
          permanentTarget
            ? "This cannot be undone. The record and its slug will be gone forever."
            : "It will be hidden everywhere and can be restored later from the trash view."
        }
        confirmLabel={permanentTarget ? "Delete forever" : "Move to trash"}
        destructive
        loading={confirmDialog.loading}
        onConfirm={confirmDialog.confirm}
        onCancel={confirmDialog.cancel}
      />
    </>
  );
}
