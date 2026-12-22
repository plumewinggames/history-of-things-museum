"use client";

import { useState } from "react";
import Link from "next/link";
import { GitCompare, X } from "lucide-react";
import { buildComparePairSlug } from "@/lib/diff";
import type { Artifact } from "@/lib/types";

interface CompareDrawerProps {
  artifacts: Artifact[];
  initialSlug?: string;
}

export function CompareDrawer({ artifacts, initialSlug }: CompareDrawerProps) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(() => {
    if (initialSlug && artifacts.length >= 2) {
      const other = artifacts.find((a) => a.slug !== initialSlug)?.slug;
      return other ? [initialSlug, other] : [initialSlug];
    }
    return artifacts.slice(0, 2).map((a) => a.slug);
  });

  function toggleSlug(slug: string) {
    setSelected((prev) => {
      if (prev.includes(slug)) {
        return prev.length > 1 ? prev.filter((s) => s !== slug) : prev;
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), slug];
      }
      return [...prev, slug];
    });
  }

  const compareHref =
    selected.length === 2
      ? `/compare/${buildComparePairSlug(selected[0], selected[1])}`
      : `/compare?items=${selected.join(",")}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium text-foreground hover:border-accent transition-colors"
      >
        <GitCompare className="h-4 w-4 text-accent" />
        <span>Quick Compare</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Compare artifacts drawer"
        >
          <div className="w-full max-w-md bg-background border-l border-border h-full flex flex-col justify-between p-6 shadow-xl overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold">Compare Models</h2>
                  <p className="text-xs text-muted mt-0.5">
                    Select 2 or 3 artifacts from this lineage
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close compare drawer"
                  className="rounded-lg p-1.5 hover:bg-surface-muted transition-colors"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-2">
                {artifacts.map((item) => {
                  const isSelected = selected.includes(item.slug);
                  return (
                    <button
                      key={item.slug}
                      type="button"
                      onClick={() => toggleSlug(item.slug)}
                      className={`w-full text-left rounded-xl border p-3.5 transition-colors flex items-center justify-between ${
                        isSelected
                          ? "border-accent bg-accent-soft/40"
                          : "border-border bg-surface hover:border-foreground/30"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-mono text-muted">{item.year}</div>
                        <div className="font-semibold text-sm">{item.name}</div>
                      </div>
                      <span
                        className={`text-xs font-mono px-2 py-0.5 rounded ${
                          isSelected
                            ? "bg-accent text-white"
                            : "bg-surface-muted text-muted"
                        }`}
                      >
                        {isSelected ? "Selected" : "Select"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between gap-3">
              <span className="text-xs font-mono text-muted">
                {selected.length}/3 selected
              </span>
              {selected.length >= 2 ? (
                <Link
                  href={compareHref}
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background hover:bg-accent transition-colors"
                >
                  <GitCompare className="h-4 w-4" />
                  <span>Open Comparison</span>
                </Link>
              ) : (
                <span className="text-xs text-muted">Pick at least 2 models</span>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
