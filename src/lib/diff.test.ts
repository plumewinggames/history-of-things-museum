import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SEED_ARTIFACTS } from "../data/seed";
import {
  buildComparePairSlug,
  compareArtifacts,
  computePercentDelta,
  computeStepDeltas,
  formatPercentDelta,
  parseComparePairSlug,
} from "./diff";
import type { Artifact } from "./types";

describe("diff engine", () => {
  it("computes +1500% memory delta from PS1 to PS2", () => {
    const ps1 = SEED_ARTIFACTS.find((a) => a.slug === "1994-playstation-1")!;
    const ps2 = SEED_ARTIFACTS.find((a) => a.slug === "2000-playstation-2")!;
    const deltas = computeStepDeltas(ps1, ps2);
    const mem = deltas.find((d) => d.key === "memory");
    assert.ok(mem);
    assert.equal(mem.percentDelta, 1500);
    assert.equal(mem.formattedDelta, "+1500%");
  });

  it("computes +200% weight delta from PS1 to PS5", () => {
    const ps1 = SEED_ARTIFACTS.find((a) => a.slug === "1994-playstation-1")!;
    const ps5 = SEED_ARTIFACTS.find((a) => a.slug === "2020-playstation-5")!;
    const rows = compareArtifacts([ps1, ps5]);
    const weightRow = rows.find((r) => r.key === "weight");
    assert.ok(weightRow);
    assert.equal(weightRow.status, "changed");
    assert.equal(weightRow.deltaLabel, "+200%");
  });

  it("marks unchanged, changed, added, and removed specs accurately", () => {
    const base: Artifact = {
      ...SEED_ARTIFACTS[0],
      slug: "test-a",
      specs: {
        same: { label: "Same", value: "100 kg", numericValue: 100, unit: "kg" },
        changed: { label: "Changed", value: "50 hp", numericValue: 50, unit: "hp" },
        removed: { label: "Removed", value: "Carburetor" },
      },
    };
    const next: Artifact = {
      ...SEED_ARTIFACTS[0],
      slug: "test-b",
      specs: {
        same: { label: "Same", value: "100 kg", numericValue: 100, unit: "kg" },
        changed: { label: "Changed", value: "75 hp", numericValue: 75, unit: "hp" },
        added: { label: "Added", value: "Fuel Injection" },
      },
    };

    const rows = compareArtifacts([base, next]);
    assert.equal(rows.find((r) => r.key === "same")?.status, "unchanged");
    assert.equal(rows.find((r) => r.key === "changed")?.status, "changed");
    assert.equal(rows.find((r) => r.key === "changed")?.deltaLabel, "+50%");
    assert.equal(rows.find((r) => r.key === "added")?.status, "added");
    assert.equal(rows.find((r) => r.key === "removed")?.status, "removed");
  });

  it("handles 3-artifact comparison", () => {
    const a1 = SEED_ARTIFACTS.find((a) => a.slug === "2007-iphone-2g")!;
    const a2 = SEED_ARTIFACTS.find((a) => a.slug === "2010-iphone-4")!;
    const a3 = SEED_ARTIFACTS.find((a) => a.slug === "2023-iphone-15")!;
    const rows = compareArtifacts([a1, a2, a3]);
    const ramRow = rows.find((r) => r.key === "memory");
    assert.ok(ramRow);
    assert.equal(ramRow.values.length, 3);
    assert.equal(ramRow.status, "changed");
  });

  it("returns null percent delta when baseline is zero", () => {
    const zero = { label: "Storage", value: "0 GB", numericValue: 0, unit: "GB" };
    const nonzero = { label: "Storage", value: "60 GB", numericValue: 60, unit: "GB" };
    assert.equal(computePercentDelta(zero, nonzero), null);
  });

  it("formats negative and zero percent deltas", () => {
    assert.equal(formatPercentDelta(-12.34), "-12%");
    assert.equal(formatPercentDelta(-3.45), "-3.5%");
    assert.equal(formatPercentDelta(0), "0%");
  });

  it("builds and parses compare pair slugs", () => {
    const slug = buildComparePairSlug("2007-iphone-2g", "2023-iphone-15");
    assert.equal(slug, "2007-iphone-2g-vs-2023-iphone-15");
    assert.deepEqual(parseComparePairSlug(slug), ["2007-iphone-2g", "2023-iphone-15"]);
    assert.equal(parseComparePairSlug("invalid-slug"), null);
  });
});
