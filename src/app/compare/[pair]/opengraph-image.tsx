import { parseComparePairSlug } from "@/lib/diff";
import { renderMuseumOgImage } from "@/lib/og";
import { getAllInLineagePairs, getArtifactBySlug } from "@/lib/repository";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getAllInLineagePairs().map((pair) => ({ pair }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ pair: string }>;
}) {
  const { pair } = await params;
  const parsed = parseComparePairSlug(pair);
  const a = parsed ? await getArtifactBySlug(parsed[0]) : undefined;
  const b = parsed ? await getArtifactBySlug(parsed[1]) : undefined;

  return renderMuseumOgImage({
    eyebrow: "Side-by-Side Specification Diff",
    title: a && b ? `${a.name} vs ${b.name}` : "Artifact Comparison",
    subtitle:
      a && b
        ? `${a.year} → ${b.year} · Automated spec delta & visual overlay`
        : "Compare historical product generations",
    footer: a?.maker ?? "Compare Engine",
  });
}
