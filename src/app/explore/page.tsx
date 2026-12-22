import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getArtifacts, getCategories, getLineages } from "@/lib/repository";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Explore Categories",
  description: "Browse all 10 historical engineering and industrial design categories.",
};

export default async function ExplorePage() {
  const categories = getCategories();
  const lineages = getLineages();
  const artifacts = await getArtifacts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-10">
      <div className="space-y-3 border-b border-border pb-6">
        <p className="text-xs font-mono uppercase tracking-widest text-accent">
          Curatorial Directory
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Explore by Category
        </h1>
        <p className="text-muted max-w-2xl">
          Ten foundational domains of human-made artifacts. Select a category to inspect its documented lineages and evolutionary timelines.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {categories.map((cat) => {
          const catLineages = lineages.filter((l) => l.categorySlug === cat.slug);
          const catArtifactCount = artifacts.filter((a) => a.categorySlug === cat.slug).length;

          return (
            <Link
              key={cat.slug}
              href={`/explore/${cat.slug}`}
              className="group rounded-xl border border-border bg-surface p-6 hover:border-accent hover:shadow-sm transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-muted"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: cat.accentColor }}
                    />
                    {cat.subcategories.map((s) => s.name).join(" · ")}
                  </span>
                  <span className="text-xs font-mono text-muted">
                    {catLineages.length} lineages · {catArtifactCount} items
                  </span>
                </div>
                <h2 className="mt-3 font-display text-2xl font-bold group-hover:text-accent transition-colors">
                  {cat.name}
                </h2>
                <p className="mt-2 text-sm text-muted leading-relaxed">
                  {cat.description}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-border/70 flex items-center justify-between text-xs font-semibold">
                <span>Browse {cat.name}</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
