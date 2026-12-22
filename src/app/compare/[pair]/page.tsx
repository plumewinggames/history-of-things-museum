import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { CompareWorkspace } from "@/components/CompareWorkspace";
import { parseComparePairSlug } from "@/lib/diff";
import {
  getAllInLineagePairs,
  getArtifactBySlug,
  getArtifacts,
  getCategories,
} from "@/lib/repository";
import type { Metadata } from "next";

export const dynamicParams = true;

export function generateStaticParams() {
  return getAllInLineagePairs()
    .slice(0, 6)
    .map((pair) => ({ pair }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pair: string }>;
}): Promise<Metadata> {
  const { pair } = await params;
  const parsed = parseComparePairSlug(pair);
  if (!parsed) return { title: "Comparison Not Found" };
  const a = await getArtifactBySlug(parsed[0]);
  const b = await getArtifactBySlug(parsed[1]);
  if (!a || !b) return { title: "Comparison Not Found" };
  return {
    title: `${a.name} vs ${b.name}`,
    description: `Compare ${a.name} (${a.year}) and ${b.name} (${b.year}) specs and deltas.`,
  };
}

export default async function ComparePairPage({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await params;
  const parsed = parseComparePairSlug(pair);
  if (!parsed) notFound();

  const a = await getArtifactBySlug(parsed[0]);
  const b = await getArtifactBySlug(parsed[1]);
  if (!a || !b || a.categorySlug !== b.categorySlug) {
    notFound();
  }

  const allArtifacts = await getArtifacts();
  const categories = getCategories();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <div className="space-y-2 border-b border-border pb-5">
        <Link
          href={`/lineage/${a.lineageSlug}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Lineage
        </Link>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          {a.name} <span className="text-accent">vs</span> {b.name}
        </h1>
      </div>

      <CompareWorkspace
        allArtifacts={allArtifacts}
        categories={categories}
        initialSlugs={[a.slug, b.slug]}
      />
    </div>
  );
}
