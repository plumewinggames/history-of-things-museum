"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import type { Revision } from "@/lib/types";

interface CuratorQueueProps {
  initialRevisions: Revision[];
}

export function CuratorQueue({ initialRevisions }: CuratorQueueProps) {
  const [revisions, setRevisions] = useState<Revision[]>(initialRevisions);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function decide(id: string, decision: "approved" | "rejected") {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/revisions/${id}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reviewNote: notes[id] ?? "" }),
      });
      const data = (await res.json()) as { error?: string; revision?: Revision };
      if (!res.ok || !data.revision) {
        setError(data.error || "Review action failed.");
      } else {
        setRevisions((prev) =>
          prev.map((r) => (r.id === id ? data.revision! : r))
        );
      }
    } catch {
      setError("Network error while reviewing revision.");
    } finally {
      setBusyId(null);
    }
  }

  const pending = revisions.filter((r) => r.status === "pending");
  const history = revisions.filter((r) => r.status !== "pending");

  return (
    <div className="space-y-8">
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">
          Pending Queue ({pending.length})
        </h2>
        {pending.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-surface p-8 text-center text-sm text-muted">
            No pending revisions. All community submissions have been reviewed.
          </div>
        ) : (
          <div className="space-y-4">
            {pending.map((rev) => (
              <div
                key={rev.id}
                className="rounded-2xl border border-border bg-surface p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
                  <div>
                    <div className="text-xs font-mono uppercase text-accent">
                      {rev.type === "create_artifact"
                        ? "New Artifact Proposal"
                        : `Edit to ${rev.artifactSlug}`}{" "}
                      · {rev.lineageSlug}
                    </div>
                    <h3 className="font-display text-xl font-bold mt-0.5">
                      {rev.payload.name || rev.artifactSlug}
                      {rev.payload.year ? ` (${rev.payload.year})` : ""}
                    </h3>
                    <div className="text-xs text-muted mt-0.5">
                      Submitted by {rev.submittedByName} ({rev.submittedByEmail})
                    </div>
                  </div>
                  <span className="rounded-full bg-amber-100 border border-amber-200 px-2.5 py-0.5 font-mono text-xs text-amber-900">
                    {rev.id}
                  </span>
                </div>

                <div className="text-sm">
                  <strong className="text-xs font-mono uppercase text-muted block mb-1">
                    Rationale
                  </strong>
                  <p>{rev.rationale}</p>
                </div>

                <div className="rounded-xl border border-border bg-surface-muted/40 p-3 text-xs font-mono overflow-x-auto">
                  <pre>{JSON.stringify(rev.payload, null, 2)}</pre>
                </div>

                {rev.imageAttribution && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-3 text-xs">
                    <strong>Attribution Verified:</strong>{" "}
                    {rev.imageAttribution.license} ·{" "}
                    <a
                      href={rev.imageAttribution.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      {rev.imageAttribution.sourceUrl}
                    </a>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <input
                    type="text"
                    value={notes[rev.id] ?? ""}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [rev.id]: e.target.value }))
                    }
                    placeholder="Optional curator review note..."
                    className="flex-1 min-w-[200px] rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  />
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => void decide(rev.id, "approved")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                  >
                    <Check className="h-4 w-4" />
                    Approve &amp; Merge
                  </button>
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => void decide(rev.id, "rejected")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                  >
                    <X className="h-4 w-4" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {history.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-xl font-bold">
            Reviewed History ({history.length})
          </h2>
          <div className="rounded-xl border border-border bg-surface divide-y divide-border">
            {history.map((rev) => (
              <div
                key={rev.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm"
              >
                <div>
                  <span className="font-semibold">
                    {rev.payload.name || rev.artifactSlug}
                  </span>
                  <span className="text-muted ml-2 text-xs">
                    by {rev.submittedByEmail}
                  </span>
                  {rev.reviewNote && (
                    <div className="text-xs text-muted mt-0.5">
                      Note: {rev.reviewNote}
                    </div>
                  )}
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-xs uppercase ${
                    rev.status === "approved"
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {rev.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
