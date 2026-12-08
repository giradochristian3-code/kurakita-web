import test from "node:test";
import assert from "node:assert/strict";
import {
  getSpeciesBySlug,
  mergeSpeciesWithDb,
  SPECIES_CATALOG,
} from "../src/content/species";
import { getTurtleHabitat } from "../src/lib/filter";
import type { Product } from "../src/lib/types";

test("species catalog provides 6 land and 6 water turtle species including Aldabra, CST, and AST with safety warnings", () => {
  const land = SPECIES_CATALOG.filter((entry) => entry.habitat === "land");
  const water = SPECIES_CATALOG.filter((entry) => entry.habitat === "water");

  assert.equal(land.length, 6);
  assert.equal(water.length, 6);

  for (const entry of SPECIES_CATALOG) {
    assert.equal(entry.product.category, "turtle");
    assert.ok(entry.product.price_rupiah > 0);
    assert.ok(entry.product.image_path?.startsWith("/images/products/"));
    assert.ok(entry.product.scientific_name && entry.product.scientific_name.length > 5);
    assert.equal(getTurtleHabitat(entry.product), entry.habitat);
  }

  const aldabra = getSpeciesBySlug("kura-kura-darat-aldabra");
  assert.equal(aldabra?.cautionLevel, "size");
  assert.ok(aldabra?.careWarning);

  const cst = getSpeciesBySlug("kura-kura-air-cst");
  const ast = getSpeciesBySlug("kura-kura-air-ast");
  assert.equal(cst?.cautionLevel, "high");
  assert.equal(ast?.cautionLevel, "high");
  assert.ok(cst?.careWarning?.includes("pinset"));
  assert.ok(ast?.careWarning?.includes("gigitan"));
});

test("getSpeciesBySlug resolves sulcata and mergeSpeciesWithDb prioritizes live DB rows", () => {
  const sulcata = getSpeciesBySlug("kura-kura-darat-sulcata");
  assert.ok(sulcata);
  assert.equal(sulcata.product.scientific_name, "Centrochelys sulcata");

  const customDbSulcata: Product = {
    ...sulcata.product,
    id: "db-uuid-sulcata",
    price_rupiah: 1350000,
    availability: "unavailable",
  };

  const merged = mergeSpeciesWithDb([customDbSulcata]);
  const mergedSulcata = merged.find(
    (entry) => entry.product.slug === "kura-kura-darat-sulcata"
  );

  assert.equal(mergedSulcata?.product.id, "db-uuid-sulcata");
  assert.equal(mergedSulcata?.product.price_rupiah, 1350000);
  assert.equal(mergedSulcata?.product.availability, "unavailable");
});
