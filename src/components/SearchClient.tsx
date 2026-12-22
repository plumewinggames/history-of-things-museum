"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { searchCatalog } from "@/lib/search";
import type { Artifact, Category, Lineage } from "@/lib/types";

interface SearchClientProps {
  allArtifacts: Artifact[];
  allLineages: Lineage[];
  allCategories: Category[];
  initialQuery: string;
  initialCategory: string;
  initialDecade: string;
  initialMaker: string;
}

export function SearchClient({
  allArtifacts,
  allLineages,
  allCategories,
  initialQuery,
  initialCategory,
  initialDecade,
  initialMaker,
}: SearchClientProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [q, setQ] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [decade, setDecade] = useState(initialDecade);
  const [maker, setMaker] = useState(initialMaker);

  const result = useMemo(
    () =>
      searchCatalog(allArtifacts, allLineages, allCategories, {
        q,
        category,
        decade,
        maker,
      }),
    [allArtifacts, allLineages, allCategories, q, category, decade, maker]
  );

  function updateUrl(next: {
    q?: string;
    category?: string;
    decade?: string;
    maker?: string;
  }) {
    const params = new URLSearchParams();
    const nq = next.q ?? q;
    const nc = next.category ?? category;
    const nd = next.decade ?? decade;
    const nm = next.maker ?? maker;
    if (nq.trim()) params.set("q", nq.trim());
    if (nc) params.set("category", nc);
    if (nd) params.set("decade", nd);
    if (nm) params.set("maker", nm);
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  function clearFilters() {
    setQ("");
    setCategory("");
    setDecade("");
    setMaker("");
    router.replace(pathname, { scroll: false });
  }

  const hasFilters = Boolean(q || category || decade || maker);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-border bg-surface p-5 space-y-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            type="search"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              updateUrl({ q: e.target.value });
            }}
            placeholder="Search models, specs, makers, or designers (e.g. Giugiaro, OLED, Emotion Engine)..."
            aria-label="Search archive"
            className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-[11px] font-mono uppercase text-muted mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                updateUrl({ category: e.target.value });
              }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="">All Categories</option>
              {allCategories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-muted mb-1">
              Decade
            </label>
            <select
              value={decade}
              onChange={(e) => {
                setDecade(e.target.value);
                updateUrl({ decade: e.target.value });
              }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="">All Decades</option>
              {result.availableDecades.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-muted mb-1">
              Maker
            </label>
            <select
              value={maker}
              onChange={(e) => {
                setMaker(e.target.value);
                updateUrl({ maker: e.target.value });
              }}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
            >
              <option value="">All Makers</option>
              {result.availableMakers.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-muted pt-1">
          <span className="font-mono">
            {result.artifacts.length} artifacts · {result.lineages.length} lineages
          </span>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-accent hover:underline font-medium"
            >
              <X className="h-3.5 w-3.5" /> Clear filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {result.artifacts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-surface p-10 text-center space-y-2">
          <h2 className="font-display text-xl font-bold">No matching artifacts</h2>
          <p className="text-sm text-muted">
            Try clearing a filter or searching by maker, decade, or specification.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.artifacts.map((artifact) => (
            <Link
              key={artifact.slug}
              href={`/artifact/${artifact.slug}`}
              className="group rounded-xl border border-border bg-surface p-5 hover:border-accent transition-colors flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-muted">
                  <span>{artifact.year}</span>
                  <span>{artifact.maker}</span>
                </div>
                <h3 className="mt-1.5 font-display text-lg font-bold group-hover:text-accent transition-colors">
                  {artifact.name}
                </h3>
                {artifact.designer && (
                  <div className="text-xs text-accent mt-0.5">
                    Designer: {artifact.designer}
                  </div>
                )}
                <p className="mt-2 text-xs text-muted line-clamp-2">
                  {artifact.summary}
                </p>
              </div>
              <div className="pt-2 border-t border-border/70 flex flex-wrap gap-1.5">
                {Object.values(artifact.specs)
                  .slice(0, 2)
                  .map((s) => (
                    <span
                      key={s.label}
                      className="rounded bg-surface-muted px-2 py-0.5 font-mono text-[11px]"
                    >
                      {s.value}
                    </span>
                  ))}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
