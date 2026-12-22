"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  GitCompare,
  Sparkles,
} from "lucide-react";
import { ArtifactPlate } from "@/components/ArtifactPlate";
import { CompareDrawer } from "@/components/CompareDrawer";
import { SuggestEditModal } from "@/components/SuggestEditModal";
import { buildComparePairSlug, computeStepDeltas } from "@/lib/diff";
import type { Artifact, AuthUser, Lineage } from "@/lib/types";

interface LineageViewerProps {
  lineage: Lineage;
  artifacts: Artifact[];
  user?: AuthUser | null;
}

function AnimatedDeltaBadge({ value }: { value: string }) {
  const isPositive = value.startsWith("+");
  const isNegative = value.startsWith("-");
  const tone = isPositive
    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
    : isNegative
    ? "bg-amber-100 text-amber-900 border-amber-200"
    : "bg-surface-muted text-muted border-border";

  return (
    <motion.span
      key={value}
      initial={{ opacity: 0, y: 4, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-mono font-semibold ${tone}`}
    >
      {value}
    </motion.span>
  );
}

export function LineageViewer({ lineage, artifacts, user }: LineageViewerProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewMode, setViewMode] = useState<"exhibition" | "wiki">(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("view") === "wiki") return "wiki";
    }
    return "exhibition";
  });

  const current = artifacts[activeIndex] ?? artifacts[0];
  const previous = activeIndex > 0 ? artifacts[activeIndex - 1] : null;
  const stepDeltas = useMemo(
    () => computeStepDeltas(previous, current),
    [previous, current]
  );

  const deltaByKey = useMemo(() => {
    const map = new Map<string, string>();
    for (const d of stepDeltas) {
      map.set(d.key, d.formattedDelta);
    }
    return map;
  }, [stepDeltas]);

  const setMode = useCallback(
    (mode: "exhibition" | "wiki") => {
      setViewMode(mode);
      const url = mode === "wiki" ? `${pathname}?view=wiki` : pathname;
      router.replace(url, { scroll: false });
    },
    [pathname, router]
  );

  const stepBy = useCallback(
    (delta: number) => {
      setActiveIndex((prev) =>
        Math.max(0, Math.min(artifacts.length - 1, prev + delta))
      );
    },
    [artifacts.length]
  );

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        // Allow left/right on range slider itself without double-stepping
        if ((e.target as HTMLInputElement).type !== "range") return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepBy(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepBy(1);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepBy]);

  const firstToLastCompareHref =
    artifacts.length >= 2
      ? `/compare/${buildComparePairSlug(
          artifacts[0].slug,
          artifacts[artifacts.length - 1].slug
        )}`
      : "/compare";

  return (
    <div className="space-y-8">
      {/* Toolbar: Exhibition vs Wiki toggle + Compare + Suggest Edit */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
        <div
          className="inline-flex rounded-lg border border-border bg-surface p-1"
          role="tablist"
          aria-label="Lineage view mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "exhibition"}
            onClick={() => setMode("exhibition")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === "exhibition"
                ? "bg-foreground text-background"
                : "text-muted hover:text-foreground"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Exhibition View
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "wiki"}
            onClick={() => setMode("wiki")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              viewMode === "wiki"
                ? "bg-foreground text-background"
                : "text-muted hover:text-foreground"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            Wiki View
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <CompareDrawer artifacts={artifacts} initialSlug={current.slug} />
          <Link
            href={firstToLastCompareHref}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium hover:border-accent transition-colors"
          >
            <GitCompare className="h-4 w-4 text-accent" />
            <span>First vs Latest</span>
          </Link>
          <SuggestEditModal artifact={current} user={user} />
        </div>
      </div>

      {viewMode === "exhibition" ? (
        <div className="space-y-6">
          {/* Museum Scrubber Controls */}
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="text-xs font-mono uppercase tracking-wider text-muted">
                Timeline Scrubber · Use ← / → arrow keys or drag slider
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepBy(-1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous model"
                  className="rounded-lg border border-border p-1.5 hover:bg-surface-muted disabled:opacity-35 transition-colors"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="font-mono text-xs px-2">
                  {activeIndex + 1} / {artifacts.length}
                </span>
                <button
                  type="button"
                  onClick={() => stepBy(1)}
                  disabled={activeIndex === artifacts.length - 1}
                  aria-label="Next model"
                  className="rounded-lg border border-border p-1.5 hover:bg-surface-muted disabled:opacity-35 transition-colors"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <input
              type="range"
              min={0}
              max={artifacts.length - 1}
              step={1}
              value={activeIndex}
              onChange={(e) => setActiveIndex(Number(e.target.value))}
              aria-label={`Scrub ${lineage.title} timeline`}
              className="w-full accent-[#b45309] cursor-pointer"
            />

            <div className="flex flex-wrap gap-2">
              {artifacts.map((item, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={item.slug}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`rounded-full px-3 py-1 text-xs font-mono transition-colors border ${
                      active
                        ? "bg-foreground text-background border-foreground font-semibold"
                        : "bg-surface-muted/70 text-muted border-border hover:text-foreground hover:border-foreground/40"
                    }`}
                  >
                    {item.year} · {item.name.replace(/\s*\(.*?\)/, "")}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Crossfading Hero Stage */}
          <div className="rounded-2xl border border-border bg-surface p-6 sm:p-8 min-h-[420px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.slug}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="grid gap-8 lg:grid-cols-12 items-start"
              >
                <div className="lg:col-span-5 space-y-4">
                  <ArtifactPlate artifact={current} />
                  <div className="flex items-center justify-between text-xs text-muted">
                    <span>
                      Era: <strong className="text-foreground">{current.eraLabel}</strong>
                    </span>
                    <Link
                      href={`/artifact/${current.slug}`}
                      className="font-semibold text-accent hover:underline inline-flex items-center gap-1"
                    >
                      Full Artifact Page <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-muted">
                      <span>{current.year}</span>
                      <span>·</span>
                      <span>{current.maker}</span>
                      {current.designer && (
                        <>
                          <span>·</span>
                          <span>Designer: {current.designer}</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 font-display text-3xl font-bold">
                      {current.name}
                    </h2>
                    <p className="mt-2 text-muted leading-relaxed">
                      {current.summary}
                    </p>
                    <p className="mt-2 text-sm text-foreground/85 border-l-2 border-accent pl-3">
                      {current.significance}
                    </p>
                  </div>

                  {/* Specs + Animated Numeric Deltas since previous model */}
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-mono uppercase tracking-widest text-muted">
                        Specifications {previous ? `(vs ${previous.year})` : "(Baseline Model)"}
                      </h3>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {Object.entries(current.specs).map(([key, spec]) => {
                        const delta = deltaByKey.get(key);
                        return (
                          <div
                            key={key}
                            className="rounded-xl border border-border bg-surface-muted/40 p-3.5 flex items-center justify-between gap-2"
                          >
                            <div>
                              <div className="text-xs text-muted">{spec.label}</div>
                              <div className="font-mono text-base font-semibold text-foreground mt-0.5">
                                {spec.value}
                              </div>
                            </div>
                            {delta && <AnimatedDeltaBadge value={delta} />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      ) : (
        /* Wiki View: Compact Chronological Table & Encyclopedia List */
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-surface overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-surface-muted/60 text-xs font-mono uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">Year</th>
                  <th className="px-4 py-3">Model</th>
                  <th className="px-4 py-3">Summary</th>
                  <th className="px-4 py-3">Key Specs</th>
                  <th className="px-4 py-3 text-right">Entry</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {artifacts.map((item, idx) => {
                  const prev = idx > 0 ? artifacts[idx - 1] : null;
                  const deltas = computeStepDeltas(prev, item);
                  return (
                    <tr key={item.slug} className="hover:bg-surface-muted/30 align-top">
                      <td className="px-4 py-4 font-mono font-semibold whitespace-nowrap">
                        {item.year}
                      </td>
                      <td className="px-4 py-4 font-semibold whitespace-nowrap">
                        <Link
                          href={`/artifact/${item.slug}`}
                          className="hover:text-accent transition-colors"
                        >
                          {item.name}
                        </Link>
                        {item.designer && (
                          <div className="text-xs font-normal text-muted mt-0.5">
                            {item.designer}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-4 text-muted max-w-md">
                        <p>{item.summary}</p>
                        <p className="text-xs mt-1 text-foreground/80">
                          {item.significance}
                        </p>
                      </td>
                      <td className="px-4 py-4 font-mono text-xs space-y-1">
                        {Object.entries(item.specs)
                          .slice(0, 4)
                          .map(([k, spec]) => {
                            const d = deltas.find((x) => x.key === k);
                            return (
                              <div key={k} className="flex items-center gap-2">
                                <span className="text-muted">{spec.label}:</span>
                                <span className="text-foreground font-medium">
                                  {spec.value}
                                </span>
                                {d && (
                                  <span className="text-[10px] text-accent">
                                    ({d.formattedDelta})
                                  </span>
                                )}
                              </div>
                            );
                          })}
                      </td>
                      <td className="px-4 py-4 text-right whitespace-nowrap">
                        <Link
                          href={`/artifact/${item.slug}`}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                        >
                          Inspect <ArrowLeft className="h-3 w-3 rotate-180" />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
