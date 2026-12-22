import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { SEED_ARTIFACTS, SEED_CATEGORIES, SEED_LINEAGES } from "../data/seed";
import { getDecadeLabel, searchCatalog } from "./search";

describe("searchCatalog", () => {
  it("computes decade labels correctly", () => {
    assert.equal(getDecadeLabel(1972), "1970s");
    assert.equal(getDecadeLabel(1978), "1970s");
    assert.equal(getDecadeLabel(2000), "2000s");
  });

  it("filters by category", () => {
    const res = searchCatalog(SEED_ARTIFACTS, SEED_LINEAGES, SEED_CATEGORIES, {
      category: "consumer-electronics-computing",
    });
    assert.equal(res.artifacts.length, 6);
    assert.ok(res.artifacts.every((a) => a.maker === "Apple"));
  });

  it("filters by decade (1970s includes both Audi 80 B1 and B2)", () => {
    const res = searchCatalog(SEED_ARTIFACTS, SEED_LINEAGES, SEED_CATEGORIES, {
      decade: "1970s",
    });
    assert.equal(res.artifacts.length, 2);
    assert.deepEqual(
      res.artifacts.map((a) => a.slug).sort(),
      ["1972-audi-80-b1", "1978-audi-80-b2"]
    );
  });

  it("filters by maker", () => {
    const res = searchCatalog(SEED_ARTIFACTS, SEED_LINEAGES, SEED_CATEGORIES, {
      maker: "Sony",
    });
    assert.equal(res.artifacts.length, 6);
    assert.equal(res.lineages.length, 1);
  });

  it("matches designer in free-text search", () => {
    const res = searchCatalog(SEED_ARTIFACTS, SEED_LINEAGES, SEED_CATEGORIES, {
      q: "Giugiaro",
    });
    assert.equal(res.artifacts.length, 1);
    assert.equal(res.artifacts[0].slug, "1972-audi-80-b1");
  });
});
