"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Lineage, SpecMap } from "@/lib/types";

interface ContributeWizardProps {
  lineages: Lineage[];
}

export function ContributeWizard({ lineages }: ContributeWizardProps) {
  const [lineageSlug, setLineageSlug] = useState(lineages[0]?.slug ?? "");
  const [name, setName] = useState("");
  const [year, setYear] = useState("");
  const [maker, setMaker] = useState(lineages[0]?.maker ?? "");
  const [designer, setDesigner] = useState("");
  const [summary, setSummary] = useState("");
  const [significance, setSignificance] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageLicense, setImageLicense] = useState("");
  const [imageSourceUrl, setImageSourceUrl] = useState("");
  const [rationale, setRationale] = useState("");
  const [specValues, setSpecValues] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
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

  const selectedLineage = useMemo(
    () => lineages.find((l) => l.slug === lineageSlug) ?? lineages[0],
    [lineages, lineageSlug]
  );

  function handleLineageChange(nextSlug: string) {
    setLineageSlug(nextSlug);
    const found = lineages.find((l) => l.slug === nextSlug);
    if (found) setMaker(found.maker);
    setSpecValues({});
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreatedId(null);
    setSubmitting(true);

    const specs: SpecMap = {};
    for (const field of selectedLineage?.specTemplate ?? []) {
      const raw = (specValues[field.key] ?? "").trim();
      if (!raw) continue;
      if (field.type === "number") {
        const num = Number(raw);
        if (!Number.isNaN(num)) {
          specs[field.key] = {
            label: field.label,
            value: field.unit ? `${num} ${field.unit}` : String(num),
            numericValue: num,
            unit: field.unit,
          };
        }
      } else {
        specs[field.key] = {
          label: field.label,
          value: raw,
        };
      }
    }

    try {
      const res = await fetch("/api/revisions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "create_artifact",
          lineageSlug,
          rationale,
          payload: {
            name: name.trim(),
            year: Number(year),
            maker: maker.trim(),
            designer: designer.trim() || undefined,
            summary: summary.trim(),
            significance: significance.trim() || undefined,
            imageUrl: imageUrl.trim() || undefined,
            specs,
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
        setError(data.error || "Could not submit new artifact.");
      } else {
        setCreatedId(data.revision?.id ?? "submitted");
        setName("");
        setYear("");
        setDesigner("");
        setSummary("");
        setSignificance("");
        setImageUrl("");
        setImageLicense("");
        setImageSourceUrl("");
        setRationale("");
        setSpecValues({});
      }
    } catch {
      setError("Network error while submitting artifact.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-6"
    >
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}
      {createdId && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex flex-wrap items-center justify-between gap-2">
          <span>
            New artifact proposal <strong className="font-mono">{createdId}</strong> queued for Curator review.
          </span>
          <Link href="/account" className="font-semibold underline">
            View in Account
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            Target Lineage *
          </label>
          <select
            value={lineageSlug}
            onChange={(e) => handleLineageChange(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          >
            {lineages.map((l) => (
              <option key={l.slug} value={l.slug}>
                {l.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            Artifact Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            placeholder="e.g. iPhone 16 Pro"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            Release Year *
          </label>
          <input
            type="number"
            min={1800}
            max={2100}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            required
            placeholder="2024"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            Maker *
          </label>
          <input
            type="text"
            value={maker}
            onChange={(e) => setMaker(e.target.value)}
            required
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
          Lead Designer (optional)
        </label>
        <input
          type="text"
          value={designer}
          onChange={(e) => setDesigner(e.target.value)}
          placeholder="e.g. Jony Ive"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            Summary *
          </label>
          <textarea
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            required
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            Historical Significance
          </label>
          <textarea
            rows={3}
            value={significance}
            onChange={(e) => setSignificance(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
          />
        </div>
      </div>

      {/* Dynamic Spec Template Fields */}
      <div className="rounded-xl border border-border bg-surface-muted/40 p-4 space-y-3">
        <div className="text-xs font-mono uppercase tracking-wider text-muted">
          Lineage Specification Template ({selectedLineage?.title})
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(selectedLineage?.specTemplate ?? []).map((field) => (
            <div key={field.key}>
              <label className="block text-xs text-muted mb-1">
                {field.label} {field.unit ? `(${field.unit})` : ""}
              </label>
              <input
                type={field.type === "number" ? "number" : "text"}
                step="any"
                value={specValues[field.key] ?? ""}
                onChange={(e) =>
                  setSpecValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                }
                placeholder={field.placeholder}
                className="w-full rounded-lg border border-border bg-surface px-3 py-1.5 text-sm font-mono"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Image URL + Mandatory Attribution */}
      <div className="rounded-xl border border-border bg-surface-muted/40 p-4 space-y-3">
        <div className="text-xs font-mono uppercase tracking-wider text-muted">
          Image URL &amp; Mandatory Attribution (optional)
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
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={imageLicense}
            onChange={(e) => setImageLicense(e.target.value)}
            placeholder="License (required if image URL set, e.g. CC BY-SA 4.0)"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
          <input
            type="url"
            value={imageSourceUrl}
            onChange={(e) => setImageSourceUrl(e.target.value)}
            placeholder="Source URL (required if image URL set)"
            className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1">
          Submission Rationale *
        </label>
        <input
          type="text"
          value={rationale}
          onChange={(e) => setRationale(e.target.value)}
          required
          minLength={5}
          placeholder="Sources and reason for adding this model"
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-foreground px-5 py-2.5 text-sm font-semibold text-background hover:bg-accent disabled:opacity-50 transition-colors"
        >
          {submitting ? "Submitting..." : "Submit for Curator Review"}
        </button>
      </div>
    </form>
  );
}
