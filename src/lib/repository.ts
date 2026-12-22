import { SEED_ARTIFACTS, SEED_CATEGORIES, SEED_LINEAGES } from "@/data/seed";
import { buildComparePairSlug } from "@/lib/diff";
import { readRevisions } from "@/lib/revisions";
import type { Artifact, Category, Lineage, Revision } from "@/lib/types";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getCategories(): Category[] {
  return SEED_CATEGORIES;
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return SEED_CATEGORIES.find((c) => c.slug === slug);
}

export function getLineages(): Lineage[] {
  return SEED_LINEAGES;
}

export function getLineagesByCategory(categorySlug: string): Lineage[] {
  return SEED_LINEAGES.filter((l) => l.categorySlug === categorySlug);
}

export function getLineageBySlug(slug: string): Lineage | undefined {
  return SEED_LINEAGES.find((l) => l.slug === slug);
}

export async function getArtifacts(): Promise<Artifact[]> {
  const base: Artifact[] = SEED_ARTIFACTS.map((a) => ({
    ...a,
    specs: { ...a.specs },
  }));

  let revisions: Revision[] = [];
  try {
    revisions = await readRevisions();
  } catch {
    revisions = [];
  }

  const approved = revisions
    .filter((r) => r.status === "approved")
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  for (const rev of approved) {
    if (rev.type === "edit_artifact" && rev.artifactSlug) {
      const target = base.find((a) => a.slug === rev.artifactSlug);
      if (target) {
        if (rev.payload.name) target.name = rev.payload.name;
        if (typeof rev.payload.year === "number") {
          target.year = rev.payload.year;
          target.eraLabel = `${Math.floor(rev.payload.year / 10) * 10}s`;
        }
        if (rev.payload.maker) target.maker = rev.payload.maker;
        if (rev.payload.designer !== undefined) target.designer = rev.payload.designer || undefined;
        if (rev.payload.summary) target.summary = rev.payload.summary;
        if (rev.payload.significance) target.significance = rev.payload.significance;
        if (rev.payload.imageUrl) {
          target.imageUrl = rev.payload.imageUrl;
          target.imageAttribution = rev.imageAttribution;
        }
        if (rev.payload.specs) {
          target.specs = { ...target.specs, ...rev.payload.specs };
        }
      }
    } else if (rev.type === "create_artifact") {
      const lineage = getLineageBySlug(rev.lineageSlug);
      if (lineage && rev.payload.name && rev.payload.year && rev.payload.maker && rev.payload.summary) {
        const slug = `${rev.payload.year}-${slugify(rev.payload.name)}`;
        if (!base.some((a) => a.slug === slug)) {
          const siblings = base.filter((a) => a.lineageSlug === lineage.slug);
          base.push({
            slug,
            name: rev.payload.name,
            year: rev.payload.year,
            eraLabel: rev.payload.eraLabel || `${Math.floor(rev.payload.year / 10) * 10}s`,
            maker: rev.payload.maker,
            designer: rev.payload.designer,
            summary: rev.payload.summary,
            significance: rev.payload.significance || "Community-contributed archival entry.",
            imageUrl: rev.payload.imageUrl,
            imageAttribution: rev.imageAttribution,
            lineageSlug: lineage.slug,
            categorySlug: lineage.categorySlug,
            orderIndex: siblings.length,
            specs: rev.payload.specs ?? {},
          });
        }
      }
    }
  }

  return base;
}

export async function getArtifactsByLineage(lineageSlug: string): Promise<Artifact[]> {
  const all = await getArtifacts();
  return all
    .filter((a) => a.lineageSlug === lineageSlug)
    .sort((a, b) => a.year - b.year || a.orderIndex - b.orderIndex);
}

export async function getArtifactBySlug(slug: string): Promise<Artifact | undefined> {
  const all = await getArtifacts();
  return all.find((a) => a.slug === slug);
}

export async function getAdjacentArtifacts(artifact: Artifact): Promise<{
  previous: Artifact | null;
  next: Artifact | null;
}> {
  const siblings = await getArtifactsByLineage(artifact.lineageSlug);
  const idx = siblings.findIndex((a) => a.slug === artifact.slug);
  if (idx === -1) return { previous: null, next: null };
  return {
    previous: idx > 0 ? siblings[idx - 1] : null,
    next: idx < siblings.length - 1 ? siblings[idx + 1] : null,
  };
}

export function getAllInLineagePairs(): string[] {
  const pairs: string[] = [];
  for (const lineage of SEED_LINEAGES) {
    const items = SEED_ARTIFACTS.filter((a) => a.lineageSlug === lineage.slug).sort(
      (a, b) => a.year - b.year
    );
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        pairs.push(buildComparePairSlug(items[i].slug, items[j].slug));
      }
    }
  }
  return pairs;
}
