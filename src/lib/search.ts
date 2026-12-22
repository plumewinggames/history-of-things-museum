import type { Artifact, Category, Lineage } from "@/lib/types";

export interface SearchFilters {
  q?: string;
  category?: string;
  decade?: string;
  maker?: string;
}

export interface SearchResult {
  artifacts: Artifact[];
  lineages: Lineage[];
  availableDecades: string[];
  availableMakers: string[];
}

export function getDecadeLabel(year: number): string {
  const decadeStart = Math.floor(year / 10) * 10;
  return `${decadeStart}s`;
}

export function searchCatalog(
  allArtifacts: Artifact[],
  allLineages: Lineage[],
  _allCategories: Category[],
  filters: SearchFilters
): SearchResult {
  const query = (filters.q ?? "").trim().toLowerCase();
  const category = (filters.category ?? "").trim();
  const decade = (filters.decade ?? "").trim();
  const maker = (filters.maker ?? "").trim().toLowerCase();

  const availableDecades = Array.from(
    new Set(allArtifacts.map((a) => getDecadeLabel(a.year)))
  ).sort();

  const availableMakers = Array.from(
    new Set(allArtifacts.map((a) => a.maker))
  ).sort((a, b) => a.localeCompare(b));

  const matchingArtifacts = allArtifacts.filter((artifact) => {
    if (category && artifact.categorySlug !== category) return false;
    if (decade && getDecadeLabel(artifact.year) !== decade) return false;
    if (maker && artifact.maker.toLowerCase() !== maker) return false;

    if (query) {
      const specText = Object.values(artifact.specs)
        .map((s) => `${s.label} ${s.value}`)
        .join(" ")
        .toLowerCase();

      const haystack = [
        artifact.name,
        artifact.maker,
        artifact.designer ?? "",
        artifact.summary,
        artifact.significance,
        String(artifact.year),
        artifact.eraLabel,
        specText,
      ]
        .join(" ")
        .toLowerCase();

      const tokens = query.split(/\s+/).filter(Boolean);
      if (!tokens.every((t) => haystack.includes(t))) {
        return false;
      }
    }

    return true;
  });

  const matchingLineageSlugs = new Set(matchingArtifacts.map((a) => a.lineageSlug));
  const matchingLineages = allLineages.filter((lineage) => {
    if (category && lineage.categorySlug !== category) return false;
    if (maker && lineage.maker.toLowerCase() !== maker) return false;
    if (decade || query) {
      if (matchingLineageSlugs.has(lineage.slug)) return true;
      if (!decade && query) {
        const hay = `${lineage.title} ${lineage.subtitle} ${lineage.description} ${lineage.maker}`.toLowerCase();
        return query.split(/\s+/).filter(Boolean).every((t) => hay.includes(t));
      }
      return false;
    }
    return true;
  });

  return {
    artifacts: matchingArtifacts,
    lineages: matchingLineages,
    availableDecades,
    availableMakers,
  };
}
