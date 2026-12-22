import { renderMuseumOgImage } from "@/lib/og";
import { getArtifactBySlug, getArtifacts } from "@/lib/repository";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export async function generateStaticParams() {
  const artifacts = await getArtifacts();
  return artifacts.map((a) => ({ slug: a.slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const artifact = await getArtifactBySlug(slug);
  return renderMuseumOgImage({
    eyebrow: `${artifact?.year ?? ""} · ${artifact?.maker ?? "Artifact"}`,
    title: artifact?.name ?? "Archival Artifact",
    subtitle: artifact?.summary ?? "Technical specification & lineage record",
    footer: artifact?.eraLabel ?? "Museum Entry",
  });
}
