"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/admin/ui";

function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

/**
 * Simple confirm dialog for destructive/irreversible admin actions
 * (soft delete, permanent delete, archive, revoke access, etc.).
 */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = true,
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: ReactNode;
  confirmLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const isClient = useIsClient();
  if (!open || !isClient) return null;

  return createPortal(
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4" role="presentation">
      <button
        type="button"
        aria-label="Close dialog backdrop"
        className="absolute inset-0 cursor-pointer bg-slate-900/50"
        onClick={onCancel}
      />
      <div role="alertdialog" aria-modal="true" className="relative z-10 w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start gap-3">
          <span className={`inline-flex size-9 shrink-0 items-center justify-center rounded-full ${destructive ? "bg-red-100 text-red-600" : "bg-primary-700/10 text-primary-700"}`}>
            <AlertTriangle className="size-4.5" strokeWidth={2} />
          </span>
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">{title}</h3>
            {description ? <div className="mt-1 text-sm text-slate-500">{description}</div> : null}
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant={destructive ? "danger" : "primary"} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/** Convenience hook: manages open/loading state for a single confirm action. */
export function useConfirm() {
  const [state, setState] = useState<{ open: boolean; loading: boolean; onConfirm: () => Promise<void> | void }>({
    open: false,
    loading: false,
    onConfirm: () => {},
  });

  function ask(onConfirm: () => Promise<void> | void) {
    setState({ open: true, loading: false, onConfirm });
  }

  function cancel() {
    setState((s) => ({ ...s, open: false }));
  }

  async function confirm() {
    setState((s) => ({ ...s, loading: true }));
    try {
      await state.onConfirm();
    } finally {
      setState({ open: false, loading: false, onConfirm: () => {} });
    }
  }

  return { open: state.open, loading: state.loading, ask, cancel, confirm };
}
