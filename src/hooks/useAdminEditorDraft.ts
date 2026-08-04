"use client";

import { useEffect, useRef, useState } from "react";
import { clearAdminDraft, writeAdminDraft } from "@/lib/admin-editor-draft";

/**
 * Autosaves `value` to localStorage while `hydrated` is true and the payload
 * differs from the last saved/server baseline. Warns on tab close when dirty.
 */
export function useAdminEditorDraft<T>({
  draftKey,
  value,
  hydrated,
  version = null,
  debounceMs = 700,
}: {
  draftKey: string;
  value: T;
  /** Set true only after server load (and optional draft restore) finished. */
  hydrated: boolean;
  version?: number | null;
  debounceMs?: number;
}) {
  const baselineRef = useRef<string>("");
  const [dirty, setDirty] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState<number | null>(null);

  function serialize(v: T) {
    try {
      return JSON.stringify(v);
    } catch {
      return "";
    }
  }

  /** Call after loading server data (or restored draft) to set the clean baseline. */
  function setBaseline(next: T) {
    baselineRef.current = serialize(next);
    setDirty(false);
  }

  /** Call after a successful server save. */
  function markSaved(next: T = value) {
    baselineRef.current = serialize(next);
    setDirty(false);
    setDraftSavedAt(null);
    clearAdminDraft(draftKey);
  }

  /** After restoring a local draft: baseline = server copy, value = draft. */
  function noteRestored(serverBaseline: T, updatedAt: number) {
    baselineRef.current = serialize(serverBaseline);
    setDirty(true);
    setDraftSavedAt(updatedAt);
  }

  function persistNow() {
    writeAdminDraft(draftKey, value, version);
    setDraftSavedAt(Date.now());
  }

  useEffect(() => {
    if (!hydrated || !draftKey) return;
    const serialized = serialize(value);
    if (!baselineRef.current) {
      baselineRef.current = serialized;
      return;
    }
    if (serialized === baselineRef.current) {
      setDirty(false);
      return;
    }
    setDirty(true);
    const timer = window.setTimeout(() => {
      writeAdminDraft(draftKey, value, version);
      setDraftSavedAt(Date.now());
    }, debounceMs);
    return () => window.clearTimeout(timer);
  }, [value, hydrated, draftKey, version, debounceMs]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      writeAdminDraft(draftKey, value, version);
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty, draftKey, value, version]);

  return {
    dirty,
    draftSavedAt,
    setBaseline,
    markSaved,
    noteRestored,
    persistNow,
  };
}
