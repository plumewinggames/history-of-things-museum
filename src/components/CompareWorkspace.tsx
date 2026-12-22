"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { OverlayCompareSlider } from "@/components/OverlayCompareSlider";
import { buildComparePairSlug, compareArtifacts } from "@/lib/diff";
import type { Artifact, Category, DiffStatus } from "@/lib/types";

interface CompareWorkspaceProps {
  allArtifacts: Artifact[];
  categories: Category[];
  initialSlugs: string[];
}

const STATUS_BADGE: Record<DiffStatus, { label: string; cls: string }> = {
  unchanged: { label: "Unchanged", cls: "bg-surface-muted text-muted border-border" },
  changed: { label: "Changed", cls: "bg-amber-100 text-amber-900 border-amber-200" },
  added: { label: "Added", cls: "bg-emerald-100 text-emerald-800 border-emerald-200" },
  removed: { label: "Removed", cls: "bg-rose-100 text-rose-800 border-rose-200" },
};

export function CompareWorkspace({
  allArtifacts,
  categories,
  initialSlugs,
}: CompareWorkspaceProps) {
  const router = useRouter();
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    const valid = initialSlugs.filter((s) => allArtifacts.some((a) => a.slug === s));
    if (valid.length >= 2) return valid.slice(0, 3);
    return ["1994-playstation-1", "2020-playstation-5"];
  });

  const selectedArtifacts = useMemo(
    () =>
      selectedSlugs
        .map((s) => allArtifacts.find((a) => a.slug === s))
        .filter((a): a is Artifact => Boolean(a)),
    [selectedSlugs, allArtifacts]
  );

  const activeCategorySlug = selectedArtifacts[0]?.categorySlug ?? categories[0]?.slug;
  const sameCategoryArtifacts = useMemo(
    () => allArtifacts.filter((a) => a.categorySlug === activeCategorySlug),
    [allArtifacts, activeCategorySlug]
  );

  const diffRows = useMemo(
    () => compareArtifacts(selectedArtifacts),
    [selectedArtifacts]
  );

  function updateSlot(index: number, newSlug: string) {
    const next = [...selectedSlugs];
    next[index] = newSlug;
    setSelectedSlugs(next);
    syncUrl(next);
  }

  function addSlot() {
    if (selectedSlugs.length >= 3) return;
    const candidate = sameCategoryArtifacts.find((a) => !selectedSlugs.includes(a.slug));
    if (!candidate) return;
    const next = [...selectedSlugs, candidate.slug];
    setSelectedSlugs(next);
    syncUrl(next);
  }

  function removeSlot(index: number) {
    if (selectedSlugs.length <= 2) return;
    const next = selectedSlugs.filter((_, i) => i !== index);
    setSelectedSlugs(next);
    syncUrl(next);
  }

  function switchCategory(catSlug: string) {
    const items = allArtifacts.filter((a) => a.categorySlug === catSlug);
    if (items.length < 2) return;
    const next = [items[0].slug, items[items.length - 1].slug];
    setSelectedSlugs(next);
    syncUrl(next);
  }

  function syncUrl(slugs: string[]) {
    if (slugs.length === 2) {
      router.replace(`/compare/${buildComparePairSlug(slugs[0], slugs[1])}`, {
        scroll: false,
      });
    } else {
      router.replace(`/compare?items=${slugs.join(",")}`, { scroll: false });
    }
  }

  const populatedCategories = categories.filter(
    (c) => allArtifacts.filter((a) => a.categorySlug === c.slug).length >= 2
  );

  return (
    <div className="space-y-8">
      {/* Category & Artifact Picker */}
      <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-wider text-muted">
              Category (same-category comparison):
            </span>
            {populatedCategories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => switchCategory(cat.slug)}
                className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                  cat.slug === activeCategorySlug
                    ? "bg-foreground text-background border-foreground"
                    : "bg-surface-muted text-muted border-border hover:text-foreground"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {selectedSlugs.length < 3 && sameCategoryArtifacts.length >= 3 && (
            <button
              type="button"
              onClick={addSlot}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold hover:border-accent"
            >
              <Plus className="h-3.5 w-3.5" />
              Add 3rd Artifact
            </button>
          )}
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          {selectedSlugs.map((slug, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <div className="flex-1">
                <label className="block text-[11px] font-mono uppercase text-muted mb-1">
                  Artifact {idx + 1}
                </label>
                <select
                  value={slug}
                  onChange={(e) => updateSlot(idx, e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                >
                  {sameCategoryArtifacts.map((a) => (
                    <option key={a.slug} value={a.slug}>
                      {a.year} — {a.name}
                    </option>
                  ))}
                </select>
              </div>
              {selectedSlugs.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeSlot(idx)}
                  aria-label={`Remove artifact ${idx + 1}`}
                  className="mt-5 rounded-lg border border-border p-2 text-muted hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Overlay Slider for the first two artifacts */}
      {selectedArtifacts.length >= 2 && (
        <OverlayCompareSlider
          left={selectedArtifacts[0]}
          right={selectedArtifacts[selectedArtifacts.length - 1]}
        />
      )}

      {/* Diff Table */}
      <div className="rounded-2xl border border-border bg-surface overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-surface-muted/60 text-xs font-mono uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Specification</th>
              <th className="px-4 py-3">Status</th>
              {selectedArtifacts.map((a) => (
                <th key={a.slug} className="px-4 py-3">
                  <Link href={`/artifact/${a.slug}`} className="hover:text-accent">
                    {a.year} {a.name}
                  </Link>
                </th>
              ))}
              <th className="px-4 py-3 text-right">Net Delta</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {diffRows.map((row) => {
              const badge = STATUS_BADGE[row.status];
              return (
                <tr key={row.key} className="hover:bg-surface-muted/25">
                  <td className="px-4 py-3 font-medium">{row.label}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-mono font-semibold ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </td>
                  {row.values.map((val, idx) => (
                    <td key={idx} className="px-4 py-3 font-mono text-xs">
                      {val ? val.value : <span className="text-muted">—</span>}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-right font-mono text-xs font-semibold">
                    {row.deltaLabel ? (
                      <span className="rounded-full bg-accent-soft px-2 py-0.5 text-amber-300">
                        {row.deltaLabel}
                      </span>
                    ) : (
                      <span className="text-muted">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
