import { Suspense } from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/LogoutButton";
import { ROLE_PERMISSIONS } from "@/lib/auth/permissions";
import { requirePageAuth } from "@/lib/auth/server";
import { readRevisions } from "@/lib/revisions";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Account",
};

async function AccountContent() {
  const user = await requirePageAuth("read_public", "/account");
  const permissions = ROLE_PERMISSIONS[user.role];
  const myRevisions = (await readRevisions()).filter(
    (r) => r.submittedByEmail === user.email
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-accent">
            Signed-In Profile
          </p>
          <h1 className="font-display text-3xl font-bold mt-1">{user.name}</h1>
          <p className="text-sm text-muted">{user.email}</p>
        </div>
        <LogoutButton />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-muted">
            Assigned Role
          </div>
          <div className="font-display text-2xl font-bold capitalize">
            {user.role}
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {permissions.map((perm) => (
              <span
                key={perm}
                className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 font-mono text-xs"
              >
                {perm}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
          <div className="text-xs font-mono uppercase tracking-wider text-muted">
            Quick Navigation
          </div>
          <div className="flex flex-col gap-2 text-sm font-medium">
            <Link href="/explore" className="text-accent hover:underline">
              Browse Categories →
            </Link>
            {permissions.includes("create_artifacts") && (
              <Link href="/contribute" className="text-accent hover:underline">
                Contribute New Artifact →
              </Link>
            )}
            {permissions.includes("review_revisions") && (
              <Link href="/curator" className="text-accent hover:underline">
                Curator Review Queue →
              </Link>
            )}
            {permissions.includes("manage_users") && (
              <Link href="/admin" className="text-accent hover:underline">
                Admin Role Console →
              </Link>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
        <h2 className="font-display text-xl font-bold">
          Your Submitted Revisions ({myRevisions.length})
        </h2>
        {myRevisions.length === 0 ? (
          <p className="text-sm text-muted">
            You haven&apos;t submitted any edits or new artifacts yet.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {myRevisions.map((rev) => (
              <div key={rev.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <div className="font-medium text-sm">
                    {rev.type === "create_artifact"
                      ? `New Artifact: ${rev.payload.name}`
                      : `Edit: ${rev.artifactSlug}`}
                  </div>
                  <div className="text-xs text-muted">{rev.rationale}</div>
                </div>
                <span className="rounded-full border border-border bg-surface-muted px-2.5 py-0.5 font-mono text-xs uppercase">
                  {rev.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl px-4 py-12 text-sm text-muted">Loading account...</div>}>
      <AccountContent />
    </Suspense>
  );
}
