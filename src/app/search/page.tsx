import { Suspense } from "react";
import { SearchClient } from "@/components/SearchClient";
import { getArtifacts, getCategories, getLineages } from "@/lib/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search Archive",
  description:
    "Instant search across historical artifacts, makers, designers, decades, and technical specifications.",
};

async function SearchContent({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    decade?: string;
    maker?: string;
  }>;
}) {
  const params = await searchParams;
  const allArtifacts = await getArtifacts();
  const allLineages = getLineages();
  const allCategories = getCategories();

  return (
    <SearchClient
      allArtifacts={allArtifacts}
      allLineages={allLineages}
      allCategories={allCategories}
      initialQuery={params.q ?? ""}
      initialCategory={params.category ?? ""}
      initialDecade={params.decade ?? ""}
      initialMaker={params.maker ?? ""}
    />
  );
}

export default function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
    decade?: string;
    maker?: string;
  }>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <div className="border-b border-border pb-5">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">
          Archival Discovery
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
          Search the Museum
        </h1>
        <p className="text-muted mt-1">
          Filter by category, decade, maker, or free-text specifications. All filters are shareable via URL.
        </p>
      </div>

      <Suspense fallback={<div className="text-sm text-muted">Loading search index...</div>}>
        <SearchContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
