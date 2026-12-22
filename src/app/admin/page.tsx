import { Suspense } from "react";
import { ROLE_PERMISSIONS } from "@/lib/auth/permissions";
import { requirePageAuth } from "@/lib/auth/server";
import { listVisibleUsers } from "@/lib/auth/users";
import { readRevisions } from "@/lib/revisions";
import type { Role } from "@/lib/types";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Console",
};

async function AdminContent() {
  const currentUser = await requirePageAuth("manage_users", "/admin");
  const users = listVisibleUsers();
  const revisions = await readRevisions();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-10">
      <div className="border-b border-border pb-6">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">
          Governance · Signed in as {currentUser.name}
        </p>
        <h1 className="font-display text-3xl font-bold mt-1">
          Admin &amp; RBAC Console
        </h1>
        <p className="text-sm text-muted mt-1">
          Inspect user accounts, role permissions, and overall revision queue metrics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="text-xs font-mono text-muted uppercase">Registered Demo Accounts</div>
          <div className="font-mono text-3xl font-bold mt-1">{users.length}</div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="text-xs font-mono text-muted uppercase">Pending Revisions</div>
          <div className="font-mono text-3xl font-bold mt-1">
            {revisions.filter((r) => r.status === "pending").length}
          </div>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <div className="text-xs font-mono text-muted uppercase">Approved Revisions</div>
          <div className="font-mono text-3xl font-bold mt-1">
            {revisions.filter((r) => r.status === "approved").length}
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">User Directory</h2>
        <div className="rounded-xl border border-border bg-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/60 text-xs font-mono uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium">{u.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{u.email}</td>
                  <td className="px-4 py-3 font-mono text-xs uppercase font-semibold">
                    {u.role}
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">{u.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">RBAC Permission Matrix</h2>
        <div className="rounded-xl border border-border bg-surface overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-surface-muted/60 text-xs font-mono uppercase text-muted">
              <tr>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Granted Permissions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(Object.keys(ROLE_PERMISSIONS) as Role[]).map((role) => (
                <tr key={role}>
                  <td className="px-4 py-3 font-mono uppercase font-semibold">{role}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {ROLE_PERMISSIONS[role].map((p) => (
                        <span
                          key={p}
                          className="rounded-full bg-surface-muted border border-border px-2.5 py-0.5 font-mono text-xs"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12 text-sm text-muted">Loading admin console...</div>}>
      <AdminContent />
    </Suspense>
  );
}
