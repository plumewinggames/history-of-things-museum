import { renderMuseumOgImage } from "@/lib/og";
import { getLineageBySlug, getLineages } from "@/lib/repository";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getLineages().map((l) => ({ slug: l.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lineage = getLineageBySlug(slug);
  return renderMuseumOgImage({
    eyebrow: `Lineage Exhibition · ${lineage?.eraSpan ?? ""}`,
    title: lineage?.title ?? "History of Things",
    subtitle: lineage?.subtitle ?? "Interactive product evolution museum",
    footer: lineage?.maker ?? "Archival Lineage",
  });
}
