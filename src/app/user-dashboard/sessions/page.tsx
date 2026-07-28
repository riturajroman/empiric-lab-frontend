"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Laptop } from "lucide-react";
import { userDashboard, type DashboardSession } from "@/lib/user-dashboard-api";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { Card, PageHeader, Spinner, EmptyState, Button } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

export default function SessionsPage() {
  const toast = useToast();
  const router = useRouter();
  const { logout } = useUserAuth();
  const [sessions, setSessions] = useState<DashboardSession[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [confirmRevokeAll, setConfirmRevokeAll] = useState(false);
  const [revokingAll, setRevokingAll] = useState(false);

  async function refresh() {
    const res = await userDashboard.listSessions();
    setSessions(res);
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const res = await userDashboard.listSessions();
        if (!cancelled) setSessions(res);
      } catch (err) {
        if (!cancelled) toast.error(errorMessage(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleRevoke(id: string) {
    setRevokingId(id);
    try {
      await userDashboard.revokeSession(id);
      toast.success("Session signed out.");
      await refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setRevokingId(null);
    }
  }

  /**
   * Backend `revokeAllOtherSessions` (despite the name) revokes every session
   * for this user with no exclusion — including the one making this request
   * (Section 7E; there's no reliable way to identify "this" session from an
   * access token alone). So this signs the current device out too — the
   * label and confirmation copy below say so explicitly, and we redirect to
   * login right after.
   */
  async function handleRevokeAll() {
    setRevokingAll(true);
    try {
      await userDashboard.revokeAllSessions();
      toast.success("You've been signed out everywhere. Please sign in again.");
      await logout();
      router.replace("/user-dashboard/login");
    } catch (err) {
      toast.error(errorMessage(err));
      setRevokingAll(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Sessions"
        description="Devices currently signed in to your account."
        actions={
          <Button variant="secondary" onClick={() => setConfirmRevokeAll(true)} disabled={!sessions || sessions.length === 0}>
            Sign out everywhere
          </Button>
        }
      />

      <Card>
        {loading ? (
          <div className="flex justify-center py-10">
            <Spinner />
          </div>
        ) : !sessions || sessions.length === 0 ? (
          <EmptyState message="No active sessions." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {sessions.map((s) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                    <Laptop className="size-4.5" strokeWidth={2} />
                  </span>
                  <div>
                    <p className="max-w-xs truncate text-sm font-medium text-slate-900">{s.userAgent || "Unknown device"}</p>
                    <p className="text-xs text-slate-500">
                      {s.ip ?? "Unknown IP"} · Signed in {new Date(s.createdAt).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                    </p>
                  </div>
                </div>
                <Button variant="secondary" onClick={() => handleRevoke(s.id)} loading={revokingId === s.id}>
                  Sign out
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={confirmRevokeAll}
        title="Sign out everywhere?"
        description="This signs you out of every device, including this one. You'll need to sign in again."
        confirmLabel="Sign out everywhere"
        loading={revokingAll}
        onCancel={() => setConfirmRevokeAll(false)}
        onConfirm={handleRevokeAll}
      />
    </div>
  );
}
