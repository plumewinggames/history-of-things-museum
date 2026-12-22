import { Suspense } from "react";
import { CompareWorkspace } from "@/components/CompareWorkspace";
import { getArtifacts, getCategories } from "@/lib/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Compare Artifacts",
  description:
    "Side-by-side specification diff and visual overlay slider across historical product generations.",
};

async function CompareContent({
  searchParams,
}: {
  searchParams: Promise<{ items?: string }>;
}) {
  const { items } = await searchParams;
  const allArtifacts = await getArtifacts();
  const categories = getCategories();
  const initialSlugs = items
    ? items.split(",").map((s) => s.trim()).filter(Boolean)
    : ["2007-iphone-2g", "2023-iphone-15"];

  return (
    <CompareWorkspace
      allArtifacts={allArtifacts}
      categories={categories}
      initialSlugs={initialSlugs}
    />
  );
}

export default function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ items?: string }>;
}) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <div className="border-b border-border pb-5">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">
          Specification Diff Engine
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">
          Side-by-Side Comparison
        </h1>
        <p className="text-muted mt-1">
          Compare 2 or 3 artifacts in the same category with automated percent-delta calculations.
        </p>
      </div>

      <Suspense fallback={<div className="text-sm text-muted">Loading comparison engine...</div>}>
        <CompareContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
