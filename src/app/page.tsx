import Link from "next/link";
import { ArrowRight, Compass, GitCompare, Search, Sparkles } from "lucide-react";
import { getArtifacts, getCategories, getLineages } from "@/lib/repository";

const LINEAGE_COVERS: Record<string, string> = {
  "audi-80-to-a4-evolution": "/images/exhibition/lineage-audi.jpg",
  "apple-iphone-evolution": "/images/exhibition/lineage-iphone.jpg",
  "sony-playstation-evolution": "/images/exhibition/lineage-playstation.jpg",
};

export default async function HomePage() {
  const categories = getCategories();
  const lineages = getLineages();
  const artifacts = await getArtifacts();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 space-y-16">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="grid lg:grid-cols-[1.15fr_0.85fr] items-stretch">
          <div className="p-8 sm:p-12 space-y-5 flex flex-col justify-center">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface-muted px-3 py-1 text-xs font-mono uppercase tracking-wider text-muted">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              <span>{lineages.length} Curated Lineages · {artifacts.length} Archival Artifacts</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-foreground leading-[1.1]">
              Every iconic object is a conversation with its predecessor.
            </h1>
            <p className="text-lg text-muted leading-relaxed">
              Scrub through decades of engineering evolution, inspect exact specification deltas, and compare generations side-by-side—from the 1972 Audi 80 to the PlayStation 5 Pro.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-[#12100a] hover:bg-[#e5c558] transition-colors"
              >
                <Compass className="h-4 w-4" />
                Explore Categories
              </Link>
              <Link
                href="/compare/1994-playstation-1-vs-2020-playstation-5"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-5 py-2.5 text-sm font-semibold text-foreground hover:border-accent transition-colors"
              >
                <GitCompare className="h-4 w-4" />
                Compare PS1 vs PS5
              </Link>
              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-muted px-5 py-2.5 text-sm font-semibold text-foreground hover:border-accent transition-colors"
              >
                <Search className="h-4 w-4" />
                Search Archive
              </Link>
            </div>
          </div>
          <div className="relative min-h-[240px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-border bg-[#08090c]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/exhibition/hero-museum.jpg"
              alt="History of Things Obsidian and Gilded Brass Museum Exhibition Hall"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08090c]/85 via-transparent to-transparent"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-accent">
              <span>Obsidian Vault · Permanent Collection</span>
              <span>16:9 Plinth Wing</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Lineages */}
      <section className="space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-accent">
              Museum Exhibitions
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
              Featured Lineages
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-sm font-medium text-accent hover:underline inline-flex items-center gap-1"
          >
            All categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {lineages.map((lineage) => {
            const count = artifacts.filter((a) => a.lineageSlug === lineage.slug).length;
            const coverUrl = LINEAGE_COVERS[lineage.slug];
            return (
              <Link
                key={lineage.slug}
                href={`/lineage/${lineage.slug}`}
                className="group overflow-hidden rounded-xl border border-border bg-surface flex flex-col justify-between hover:border-accent hover:shadow-md transition-all"
              >
                <div>
                  {coverUrl && (
                    <div className="relative aspect-video w-full overflow-hidden border-b border-border bg-[#08090c]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={coverUrl}
                        alt={lineage.title}
                        className="h-full w-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono text-muted">
                      <span>{lineage.eraSpan}</span>
                      <span>{count} models</span>
                    </div>
                    <h3 className="font-display text-xl font-bold group-hover:text-accent transition-colors">
                      {lineage.title}
                    </h3>
                    <p className="text-sm text-muted leading-relaxed">
                      {lineage.subtitle}
                    </p>
                  </div>
                </div>
                <div className="mx-6 mb-6 pt-4 border-t border-border/70 flex items-center justify-between text-xs font-semibold text-foreground">
                  <span>Open Museum Scrubber</span>
                  <ArrowRight className="h-4 w-4 text-accent group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 10 Top-Level Categories */}
      <section className="space-y-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-accent">
            Taxonomic Index
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold mt-1">
            10 Archival Domains
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const lineageCount = lineages.filter((l) => l.categorySlug === cat.slug).length;
            return (
              <Link
                key={cat.slug}
                href={`/explore/${cat.slug}`}
                className="group rounded-xl border border-border bg-surface p-5 hover:border-accent transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cat.accentColor }}
                  />
                  <span className="text-xs font-mono text-muted">
                    {lineageCount} {lineageCount === 1 ? "lineage" : "lineages"}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg font-bold group-hover:text-accent transition-colors">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-sm text-muted line-clamp-2">
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
