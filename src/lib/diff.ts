import type { Artifact, DiffRow, DiffStatus, SpecEntry } from "@/lib/types";

export interface NumericDelta {
  key: string;
  label: string;
  previousValue: number;
  currentValue: number;
  percentDelta: number;
  formattedDelta: string;
}

export function formatPercentDelta(delta: number): string {
  const abs = Math.abs(delta);
  const roundedAbs = abs >= 10 ? Math.round(abs) : Math.round(abs * 10) / 10;
  const rounded = delta < 0 ? -roundedAbs : roundedAbs;
  if (rounded > 0) return `+${rounded}%`;
  if (rounded < 0) return `${rounded}%`;
  return "0%";
}

export function computePercentDelta(a?: SpecEntry | null, b?: SpecEntry | null): number | null {
  if (!a || !b) return null;
  if (typeof a.numericValue !== "number" || typeof b.numericValue !== "number") return null;
  if (a.numericValue === 0) return null;
  return ((b.numericValue - a.numericValue) / Math.abs(a.numericValue)) * 100;
}

export function computeStepDeltas(previous: Artifact | null, current: Artifact): NumericDelta[] {
  if (!previous) return [];
  const deltas: NumericDelta[] = [];
  for (const [key, currSpec] of Object.entries(current.specs)) {
    const prevSpec = previous.specs[key];
    const pct = computePercentDelta(prevSpec, currSpec);
    if (
      pct !== null &&
      typeof prevSpec?.numericValue === "number" &&
      typeof currSpec.numericValue === "number"
    ) {
      deltas.push({
        key,
        label: currSpec.label,
        previousValue: prevSpec.numericValue,
        currentValue: currSpec.numericValue,
        percentDelta: pct,
        formattedDelta: formatPercentDelta(pct),
      });
    }
  }
  return deltas;
}

function specEntriesEqual(a: SpecEntry | null, b: SpecEntry | null): boolean {
  if (!a && !b) return true;
  if (!a || !b) return false;
  if (typeof a.numericValue === "number" && typeof b.numericValue === "number") {
    return a.numericValue === b.numericValue && (a.unit ?? "") === (b.unit ?? "");
  }
  return String(a.value).trim() === String(b.value).trim();
}

/**
 * Compares 2 or 3 artifacts side-by-side and returns a structured diff table.
 * Status is computed from the first artifact (baseline) to the remaining artifacts.
 */
export function compareArtifacts(artifacts: Artifact[]): DiffRow[] {
  if (artifacts.length < 2) return [];

  const allKeys = new Set<string>();
  const keyLabels = new Map<string, string>();
  for (const artifact of artifacts) {
    for (const [key, entry] of Object.entries(artifact.specs)) {
      allKeys.add(key);
      if (!keyLabels.has(key)) {
        keyLabels.set(key, entry.label);
      }
    }
  }

  const rows: DiffRow[] = [];
  for (const key of allKeys) {
    const values = artifacts.map((a) => a.specs[key] ?? null);
    const first = values[0];
    const last = values[values.length - 1];

    let status: DiffStatus = "unchanged";
    const nonNull = values.filter((v): v is SpecEntry => v !== null);
    if (first === null && nonNull.length > 0) {
      status = "added";
    } else if (first !== null && last === null) {
      status = "removed";
    } else {
      const allSame = values.every((v) => specEntriesEqual(first, v));
      status = allSame ? "unchanged" : "changed";
    }

    const percentDelta = computePercentDelta(first, last);
    const deltaLabel = percentDelta !== null ? formatPercentDelta(percentDelta) : null;

    rows.push({
      key,
      label: keyLabels.get(key) ?? key,
      status,
      values,
      percentDelta,
      deltaLabel,
    });
  }

  return rows;
}

export function buildComparePairSlug(slugA: string, slugB: string): string {
  return `${slugA}-vs-${slugB}`;
}

export function parseComparePairSlug(pair: string): [string, string] | null {
  const parts = pair.split("-vs-");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return null;
  }
  return [parts[0], parts[1]];
}
