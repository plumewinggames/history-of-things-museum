import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, GitCompare } from "lucide-react";
import { ArtifactPlate } from "@/components/ArtifactPlate";
import { CompareDrawer } from "@/components/CompareDrawer";
import { SuggestEditModal } from "@/components/SuggestEditModal";
import { buildComparePairSlug, computeStepDeltas } from "@/lib/diff";
import {
  getAdjacentArtifacts,
  getArtifactBySlug,
  getArtifacts,
  getArtifactsByLineage,
  getLineageBySlug,
} from "@/lib/repository";
import type { Metadata } from "next";

export async function generateStaticParams() {
  const artifacts = await getArtifacts();
  return artifacts.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const artifact = await getArtifactBySlug(slug);
  if (!artifact) return { title: "Artifact Not Found" };
  return {
    title: `${artifact.name} (${artifact.year})`,
    description: artifact.summary,
    openGraph: {
      title: `${artifact.name} (${artifact.year})`,
      description: artifact.summary,
      type: "article",
    },
  };
}

export default async function ArtifactPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artifact = await getArtifactBySlug(slug);
  if (!artifact) notFound();

  const lineage = getLineageBySlug(artifact.lineageSlug);
  const siblings = await getArtifactsByLineage(artifact.lineageSlug);
  const { previous, next } = await getAdjacentArtifacts(artifact);
  const deltas = computeStepDeltas(previous, artifact);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: artifact.name,
    manufacturer: { "@type": "Organization", name: artifact.maker },
    releaseDate: String(artifact.year),
    description: artifact.summary,
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 space-y-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href={`/lineage/${artifact.lineageSlug}`}
          className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {lineage?.title ?? "Lineage"}
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {previous && (
            <Link
              href={`/compare/${buildComparePairSlug(previous.slug, artifact.slug)}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm font-medium hover:border-accent transition-colors"
            >
              <GitCompare className="h-4 w-4 text-accent" />
              Compare with {previous.year}
            </Link>
          )}
          <CompareDrawer artifacts={siblings} initialSlug={artifact.slug} />
          <SuggestEditModal artifact={artifact} />
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-12 items-start">
        <div className="md:col-span-5 space-y-3">
          <ArtifactPlate artifact={artifact} />
          {artifact.imageAttribution && (
            <div className="rounded-lg border border-border bg-surface p-3 text-xs text-muted">
              <div>
                License: <strong className="text-foreground">{artifact.imageAttribution.license}</strong>
              </div>
              <a
                href={artifact.imageAttribution.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:underline break-all"
              >
                Image Source
              </a>
            </div>
          )}
        </div>

        <div className="md:col-span-7 space-y-5">
          <div className="text-xs font-mono uppercase tracking-widest text-muted">
            {artifact.year} · {artifact.eraLabel} · {artifact.maker}
            {artifact.designer ? ` · Designed by ${artifact.designer}` : ""}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">
            {artifact.name}
          </h1>
          <p className="text-base text-muted leading-relaxed">
            {artifact.summary}
          </p>
          <div className="rounded-xl border border-border bg-surface p-4 text-sm">
            <div className="text-xs font-mono uppercase tracking-wider text-accent mb-1">
              Historical Significance
            </div>
            <p className="text-foreground/90">{artifact.significance}</p>
          </div>
        </div>
      </div>

      {/* Full Spec Table */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Technical Specifications</h2>
        <div className="rounded-xl border border-border bg-surface overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted/60 border-b border-border text-xs font-mono uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">Specification</th>
                <th className="px-4 py-3">Value</th>
                {previous && <th className="px-4 py-3">Delta vs {previous.year}</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {Object.entries(artifact.specs).map(([key, spec]) => {
                const delta = deltas.find((d) => d.key === key);
                return (
                  <tr key={key}>
                    <td className="px-4 py-3 text-muted">{spec.label}</td>
                    <td className="px-4 py-3 font-mono font-semibold">{spec.value}</td>
                    {previous && (
                      <td className="px-4 py-3 font-mono text-xs">
                        {delta ? (
                          <span className="rounded-full bg-accent-soft px-2 py-0.5 text-amber-300 font-semibold">
                            {delta.formattedDelta}
                          </span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Predecessor / Successor Navigation */}
      <nav
        aria-label="Lineage artifact navigation"
        className="grid gap-4 sm:grid-cols-2 pt-4 border-t border-border"
      >
        {previous ? (
          <Link
            href={`/artifact/${previous.slug}`}
            className="rounded-xl border border-border bg-surface p-4 hover:border-accent transition-colors flex items-center gap-3"
          >
            <ArrowLeft className="h-5 w-5 text-muted shrink-0" />
            <div>
              <div className="text-xs font-mono text-muted">Predecessor ({previous.year})</div>
              <div className="font-semibold">{previous.name}</div>
            </div>
          </Link>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-4 text-xs text-muted flex items-center">
            Earliest model in this lineage
          </div>
        )}

        {next ? (
          <Link
            href={`/artifact/${next.slug}`}
            className="rounded-xl border border-border bg-surface p-4 hover:border-accent transition-colors flex items-center justify-end gap-3 text-right"
          >
            <div>
              <div className="text-xs font-mono text-muted">Successor ({next.year})</div>
              <div className="font-semibold">{next.name}</div>
            </div>
            <ArrowRight className="h-5 w-5 text-muted shrink-0" />
          </Link>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-4 text-xs text-muted flex items-center justify-end">
            Latest model in this lineage
          </div>
        )}
      </nav>
    </div>
  );
}
