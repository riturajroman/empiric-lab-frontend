"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { EmptyState, Input, LinkButton, LoadingRow, PageHeader, Pagination, Select, Table, Thead } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import type { AdminListParams, ContentStatus } from "@/lib/admin-api";

type ListClient<T> = { list: (params?: AdminListParams) => Promise<{ items: T[]; total: number }> };

export type ListHelpers<T> = {
  replace: (updated: T) => void;
  remove: (id: string) => void;
};

/**
 * Shared list-page chrome (search, status filter, trash toggle, pagination, "New" button)
 * for every content module — each module supplies its own row renderer via `renderRow`.
 */
export function ContentListShell<T extends { id?: string; deletedAt?: string | null }>({
  title,
  description,
  newHref,
  newLabel = "New",
  client,
  columns,
  colSpan,
  renderRow,
  searchable = true,
  extraFilters,
  reloadKey,
}: {
  title: string;
  description?: string;
  newHref?: string;
  newLabel?: string;
  client: ListClient<T>;
  columns: ReactNode;
  colSpan: number;
  renderRow: (item: T, helpers: ListHelpers<T>) => ReactNode;
  searchable?: boolean;
  extraFilters?: ReactNode;
  reloadKey?: unknown;
}) {
  const toast = useToast();
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ContentStatus | "">("");
  const [trashed, setTrashed] = useState(false);
  const pageSize = 20;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await client.list({
          page,
          pageSize,
          search: search || undefined,
          status: status || undefined,
          includeDeleted: trashed || undefined,
        });
        if (cancelled) return;
        setItems(
          trashed
            ? res.items.filter((i) => Boolean(i.deletedAt))
            : res.items.filter((i) => !i.deletedAt),
        );
        setTotal(res.total);
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err, "Could not load items."));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, search, status, trashed, reloadKey]);

  const helpers: ListHelpers<T> = {
    replace: (updated) => {
      const nowTrashed = Boolean(updated.deletedAt);
      if (nowTrashed !== trashed) {
        setItems((prev) => prev.filter((i) => i.id !== updated.id));
        setTotal((t) => Math.max(0, t - 1));
        return;
      }
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    },
    remove: (id) => {
      setItems((prev) => prev.filter((i) => i.id !== id));
      setTotal((t) => Math.max(0, t - 1));
    },
  };

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={
          newHref ? (
            <LinkButton href={newHref}>
              <Plus className="size-4" /> {newLabel}
            </LinkButton>
          ) : null
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {searchable ? (
          <Input
            placeholder="Search…"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full sm:min-w-48 sm:flex-1 sm:max-w-xs"
          />
        ) : null}
        <Select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as ContentStatus | "");
            setPage(1);
          }}
          className="w-full sm:w-48"
        >
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
        {extraFilters ? (
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            {extraFilters}
          </div>
        ) : null}
        <label className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={trashed}
            onChange={(e) => {
              setTrashed(e.target.checked);
              setPage(1);
            }}
            className="size-4 cursor-pointer rounded border-slate-300 text-primary-700"
          />
          Show trash
        </label>
      </div>

      <Table>
        <Thead>
          <tr>{columns}</tr>
        </Thead>
        <tbody>
          {loading ? (
            <LoadingRow colSpan={colSpan} />
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={colSpan}>
                <EmptyState message={trashed ? "Trash is empty." : "Nothing here yet."} />
              </td>
            </tr>
          ) : (
            items.map((item) => renderRow(item, helpers))
          )}
        </tbody>
      </Table>

      <Pagination page={page} pageSize={pageSize} total={total} onPageChange={setPage} />
    </div>
  );
}
