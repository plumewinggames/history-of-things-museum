"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, X } from "lucide-react";
import type { Artifact, AuthUser } from "@/lib/types";
import { hasPermission } from "@/lib/auth/permissions";

interface SuggestEditModalProps {
  artifact: Artifact;
  user?: AuthUser | null;
}

export function SuggestEditModal({ artifact, user: initialUser }: SuggestEditModalProps) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(initialUser ?? null);
  const [summary, setSummary] = useState(artifact.summary);
  const [significance, setSignificance] = useState(artifact.significance);
  const [designer, setDesigner] = useState(artifact.designer ?? "");
  const [imageUrl, setImageUrl] = useState(artifact.imageUrl ?? "");
  const [imageLicense, setImageLicense] = useState(
    artifact.imageAttribution?.license ?? ""
  );
  const [imageSourceUrl, setImageSourceUrl] = useState(
    artifact.imageAttribution?.sourceUrl ?? ""
  );
  const [rationale, setRationale] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [successId, setSuccessId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);

  async function handleImageUpload(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error || "Image upload failed.");
      } else {
        setImageUrl(data.url);
      }
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
    }
  }

  useEffect(() => {
    if (!open || initialUser !== undefined) return;
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d: { user?: AuthUser | null }) => setUser(d.user ?? null))
      .catch(() => {});
  }, [open, initialUser]);

  const canSuggest = user ? hasPermission(user.role, "suggest_edits") : false;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessId(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/revisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "edit_artifact",
          lineageSlug: artifact.lineageSlug,
          artifactSlug: artifact.slug,
          rationale,
          payload: {
            summary,
            significance,
            designer: designer.trim() || undefined,
            imageUrl: imageUrl.trim() || undefined,
          },
          imageAttribution: imageUrl.trim()
            ? {
                license: imageLicense.trim(),
                sourceUrl: imageSourceUrl.trim(),
              }
            : undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; revision?: { id: string } };
      if (!res.ok) {
        setError(data.error || "Could not submit edit.");
      } else {
        setSuccessId(data.revision?.id ?? "submitted");
        setRationale("");
      }
    } catch {
      setError("Network error while submitting revision.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground hover:border-accent transition-colors"
      >
        <Pencil className="h-4 w-4 text-accent" />
        <span>Suggest Edit</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Suggest edit for ${artifact.name}`}
        >
          <div className="w-full max-w-lg rounded-2xl border border-border bg-background p-6 shadow-2xl max-h-[90vh] overflow-y-auto space-y-5">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div>
                <h2 className="font-display text-xl font-bold">
                  Suggest Edit: {artifact.name}
                </h2>
                <p className="text-xs text-muted mt-0.5">
                  Revisions enter the Curator review queue before publishing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 hover:bg-surface-muted"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!user ? (
              <div className="space-y-4 py-2">
                <p className="text-sm text-muted">
                  Sign in with a Contributor, Curator, or Admin account to propose archival edits.
                </p>
                <Link
                  href={`/login?next=${encodeURIComponent(`/artifact/${artifact.slug}`)}`}
                  className="inline-flex items-center rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background hover:bg-accent transition-colors"
                >
                  Sign In to Contribute
                </Link>
              </div>
            ) : !canSuggest ? (
              <div className="space-y-3 py-2 text-sm text-muted">
                <p>
                  Your current role (<strong className="text-foreground">{user.role}</strong>) has read-only access. Sign in as a Contributor or Curator to submit revisions.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800">
                    {error}
                  </div>
                )}
                {successId && (
                  <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
                    Revision <span className="font-mono">{successId}</span> queued for Curator review.
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Summary
                  </label>
                  <textarea
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    rows={2}
                    required
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Historical Significance
                  </label>
                  <textarea
                    value={significance}
                    onChange={(e) => setSignificance(e.target.value)}
                    rows={2}
                    required
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Lead Designer (optional)
                  </label>
                  <input
                    type="text"
                    value={designer}
                    onChange={(e) => setDesigner(e.target.value)}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>

                <div className="rounded-xl border border-border bg-surface-muted/50 p-3.5 space-y-3">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Archival Image (URL + Mandatory Attribution)
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://commons.wikimedia.org/..."
                      className="flex-1 rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                    />
                    <label className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-border bg-surface px-3 py-2 text-xs font-medium hover:border-accent">
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/avif"
                        className="sr-only"
                        disabled={uploading}
                        onChange={(e) => handleImageUpload(e.target.files?.[0])}
                      />
                      {uploading ? "Uploading..." : "Upload File"}
                    </label>
                  </div>
                  {imageUrl.trim() && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        value={imageLicense}
                        onChange={(e) => setImageLicense(e.target.value)}
                        placeholder="License (e.g. CC BY-SA 4.0)"
                        required
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                      />
                      <input
                        type="url"
                        value={imageSourceUrl}
                        onChange={(e) => setImageSourceUrl(e.target.value)}
                        placeholder="Source URL (https://...)"
                        required
                        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
                    Edit Rationale *
                  </label>
                  <input
                    type="text"
                    value={rationale}
                    onChange={(e) => setRationale(e.target.value)}
                    placeholder="Why is this update accurate?"
                    required
                    minLength={5}
                    className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-surface-muted"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background hover:bg-accent disabled:opacity-50"
                  >
                    {submitting ? "Submitting..." : "Submit Revision"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
