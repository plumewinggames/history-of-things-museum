import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { LineageViewer } from "@/components/LineageViewer";
import {
  getArtifactsByLineage,
  getCategoryBySlug,
  getLineageBySlug,
  getLineages,
} from "@/lib/repository";
import type { Metadata } from "next";

export function generateStaticParams() {
  return getLineages().map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lineage = getLineageBySlug(slug);
  if (!lineage) return { title: "Lineage Not Found" };
  return {
    title: lineage.title,
    description: lineage.description,
    openGraph: {
      title: lineage.title,
      description: lineage.subtitle,
      type: "article",
    },
  };
}

export default async function LineagePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lineage = getLineageBySlug(slug);
  if (!lineage) notFound();

  const category = getCategoryBySlug(lineage.categorySlug);
  const artifacts = await getArtifactsByLineage(lineage.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: lineage.title,
    description: lineage.description,
    about: lineage.maker,
    numberOfItems: artifacts.length,
    hasPart: artifacts.map((a) => ({
      "@type": "Product",
      name: a.name,
      manufacturer: { "@type": "Organization", name: a.maker },
      releaseDate: String(a.year),
      description: a.summary,
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <Link
            href={category ? `/explore/${category.slug}` : "/explore"}
            className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            {category?.name ?? "Explore"}
          </Link>
          <span>/</span>
          <span className="font-mono text-xs">{lineage.eraSpan}</span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          {lineage.title}
        </h1>
        <p className="text-muted max-w-3xl leading-relaxed">
          {lineage.description}
        </p>
      </div>

      <LineageViewer lineage={lineage} artifacts={artifacts} />
    </div>
  );
}
