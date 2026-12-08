import assert from "node:assert/strict";
import test from "node:test";
import { VALID_GUIDE_KEYS } from "../src/content/guides";
import {
  getSpeciesBySlug,
  mergeSpeciesWithDb,
  SPECIES_CATALOG,
} from "../src/content/species";
import { getTurtleHabitat } from "../src/lib/filter";

test("species catalog provides distinct land and water turtle species with valid metadata", () => {
  const land = SPECIES_CATALOG.filter((entry) => entry.habitat === "land");
  const water = SPECIES_CATALOG.filter((entry) => entry.habitat === "water");

  assert.equal(land.length, 4);
  assert.equal(water.length, 4);

  const slugs = new Set<string>();
  for (const entry of SPECIES_CATALOG) {
    assert.ok(!slugs.has(entry.product.slug), `duplicate slug: ${entry.product.slug}`);
    slugs.add(entry.product.slug);

    assert.equal(entry.product.category, "turtle");
    assert.equal(getTurtleHabitat(entry.product), entry.habitat);
    assert.ok(entry.product.price_rupiah > 0);
    assert.ok(entry.product.species_name && entry.product.species_name.length >= 3);
    assert.ok(entry.product.scientific_name && entry.product.scientific_name.includes(" "));
    assert.ok(entry.product.guide_key && VALID_GUIDE_KEYS.has(entry.product.guide_key));
    assert.ok(entry.dietSummary.length >= 10);
    assert.ok(entry.enclosureSummary.length >= 10);
  }
});

test("getSpeciesBySlug resolves sulcata and mergeSpeciesWithDb prioritizes live DB rows", () => {
  const sulcata = getSpeciesBySlug("kura-kura-darat-sulcata");
  assert.ok(sulcata);
  assert.equal(sulcata.product.scientific_name, "Centrochelys sulcata");

  const merged = mergeSpeciesWithDb([
    {
      ...sulcata.product,
      price_rupiah: 1290000,
      availability: "unavailable",
    },
  ]);
  const updated = merged.find((item) => item.product.slug === "kura-kura-darat-sulcata");
  assert.equal(updated?.product.price_rupiah, 1290000);
  assert.equal(updated?.product.availability, "unavailable");
});
