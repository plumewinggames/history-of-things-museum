import { Suspense } from "react";
import { CuratorQueue } from "@/components/CuratorQueue";
import { requirePageAuth } from "@/lib/auth/server";
import { readRevisions } from "@/lib/revisions";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Curator Queue",
};

async function CuratorContent() {
  const user = await requirePageAuth("review_revisions", "/curator");
  const revisions = await readRevisions();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 space-y-6">
      <div className="border-b border-border pb-5">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">
          Moderation · Curator {user.name}
        </p>
        <h1 className="font-display text-3xl font-bold mt-1">
          Curator Diff Review Queue
        </h1>
        <p className="text-sm text-muted mt-1">
          Approve or reject community edits and new artifact submissions. Approved items merge directly into the live catalog.
        </p>
      </div>

      <CuratorQueue initialRevisions={revisions} />
    </div>
  );
}

export default function CuratorPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-12 text-sm text-muted">Loading curator queue...</div>}>
      <CuratorContent />
    </Suspense>
  );
}
