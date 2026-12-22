import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  getArtifactsByLineage,
  getCategories,
  getCategoryBySlug,
  getLineagesByCategory,
} from "@/lib/repository";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getCategories().map((c) => ({ category: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return { title: "Category Not Found" };
  return {
    title: cat.name,
    description: cat.description,
  };
}

export default async function CategoryDetailPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();

  const lineages = getLineagesByCategory(category.slug);
  const lineageEntries = await Promise.all(
    lineages.map(async (lineage) => ({
      lineage,
      items: await getArtifactsByLineage(lineage.slug),
    }))
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-10">
      <div className="space-y-4">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> All Categories
        </Link>
        <div className="border-b border-border pb-6">
          <div className="flex items-center gap-2.5 text-xs font-mono uppercase tracking-widest text-muted">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: category.accentColor }}
            />
            <span>{category.subcategories.map((s) => s.name).join(" · ")}</span>
          </div>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold">
            {category.name}
          </h1>
          <p className="mt-2 text-muted max-w-2xl">{category.description}</p>
        </div>
      </div>

      {lineages.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border bg-surface p-10 text-center space-y-3">
          <h2 className="font-display text-xl font-bold">Curatorial Wing in Preparation</h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            No lineages are published in {category.name} yet. Contributors can propose new entries once a lineage is opened.
          </p>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-sm font-semibold text-background hover:bg-accent transition-colors"
          >
            Return to Explorer
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {lineageEntries.map(({ lineage, items }) => {
            return (
              <Link
                key={lineage.slug}
                href={`/lineage/${lineage.slug}`}
                className="group rounded-xl border border-border bg-surface p-6 hover:border-accent hover:shadow-md transition-all space-y-4"
              >
                <div className="flex items-center justify-between text-xs font-mono text-muted">
                  <span>{lineage.eraSpan}</span>
                  <span>{items.length} artifacts</span>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold group-hover:text-accent transition-colors">
                    {lineage.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted">{lineage.subtitle}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {items.map((item) => (
                    <span
                      key={item.slug}
                      className="rounded-md bg-surface-muted px-2 py-0.5 text-xs font-mono text-foreground"
                    >
                      {item.year}
                    </span>
                  ))}
                </div>
                <div className="pt-3 border-t border-border/70 flex items-center justify-between text-xs font-semibold">
                  <span>Launch Interactive Timeline</span>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
