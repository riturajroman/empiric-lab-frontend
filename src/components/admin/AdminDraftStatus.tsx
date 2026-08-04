/** Compact “draft saved locally” line for admin Save buttons. */
export function AdminDraftStatus({
  dirty,
  draftSavedAt,
}: {
  dirty: boolean;
  draftSavedAt: number | null;
}) {
  if (!dirty && !draftSavedAt) return null;
  return (
    <p className="text-[11px] font-medium text-amber-700">
      {dirty
        ? draftSavedAt
          ? `Draft saved locally · ${new Date(draftSavedAt).toLocaleTimeString()}`
          : "Unsaved changes…"
        : "All changes saved"}
    </p>
  );
}
