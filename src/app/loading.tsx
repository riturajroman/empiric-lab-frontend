export default function Loading() {
  return (
    <div className="flex min-h-[50vh] flex-1 items-center justify-center bg-white py-24" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3">
        <span className="size-10 animate-spin rounded-full border-2 border-primary-700/20 border-t-primary-700" />
        <span className="text-sm font-medium text-slate-500">Loading…</span>
      </div>
    </div>
  );
}
