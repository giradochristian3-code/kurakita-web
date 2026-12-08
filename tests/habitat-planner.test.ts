import test from "node:test";
import assert from "node:assert/strict";
import { SPECIES_CATALOG } from "../src/content/species";
import {
  analyzeLayoutTips,
  buildHabitatRecommendations,
  buildPlannerWhatsAppAction,
  clampItemToBounds,
  createDefaultLayout,
  evaluateHabitatSpace,
  SPECIES_SPACE_PROFILES,
} from "../src/lib/habitat-planner";
import type { Product } from "../src/lib/types";

test("evaluateHabitatSpace flags too small, compact, and ideal dimensions across species and size tiers", () => {
  const tooSmall = evaluateHabitatSpace("kura-kura-darat-sulcata", 60, 40, "baby");
  assert.equal(tooSmall.status, "too_small");
  assert.equal(tooSmall.suggestedAlternativeSlug, "kura-kura-darat-russian");

  const compact = evaluateHabitatSpace("kura-kura-darat-sulcata", 100, 60, "baby");
  assert.equal(compact.status, "compact");
  assert.equal(compact.areaM2, 0.6);
  assert.ok(compact.enclosure.name.includes("100 x 60"));

  const adultAldabraIndoor = evaluateHabitatSpace("kura-kura-darat-aldabra", 140, 80, "adult");
  assert.equal(adultAldabraIndoor.status, "too_small");
  assert.equal(adultAldabraIndoor.requiredMinLengthCm, 300);

  const ideal = evaluateHabitatSpace("kura-kura-air-common-musk", 100, 50, "baby");
  assert.equal(ideal.status, "ideal");
  assert.equal(ideal.areaM2, 0.5);

  const astIndoor = evaluateHabitatSpace("kura-kura-air-ast", 120, 60, "baby");
  assert.ok(astIndoor.enclosure.name.includes("Heavy-Duty"));

  for (const entry of SPECIES_CATALOG) {
    assert.ok(
      SPECIES_SPACE_PROFILES[entry.product.slug],
      `Missing space profile for ${entry.product.slug}`
    );
  }
});

test("buildHabitatRecommendations uses live DB prices, includes indoor enclosure, substrate, and safety forceps for AST/CST", () => {
  const dbProducts: Product[] = [
    {
      id: "db-1",
      slug: "kura-kura-darat-sulcata",
      name: "Kura-kura Darat Sulcata",
      category: "turtle",
      price_rupiah: 550000,
      description: "Sulcata aktif",
      image_path: "/images/products/tortoise-sulcata.jpg",
      availability: "available",
      species_name: "Sulcata",
      scientific_name: "Centrochelys sulcata",
      size_note: "5-6 cm",
      origin_note: "CB",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "habitat",
      is_demo: false,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
    {
      id: "db-2",
      slug: "alas-substrat-coco-husk",
      name: "Alas Substrat Coco Husk Kura-kura Darat 500g",
      category: "equipment",
      price_rupiah: 45000,
      description: "Substrat sabut kelapa",
      image_path: null,
      availability: "available",
      species_name: null,
      scientific_name: null,
      size_note: null,
      origin_note: null,
      function_text: "Alas kandang",
      usage_text: "Tebarkan",
      compatibility_note: "Kura darat",
      guide_key: "habitat",
      is_demo: false,
      created_at: "2026-01-01T00:00:00.000Z",
      updated_at: "2026-01-01T00:00:00.000Z",
    },
  ];

  const recs = buildHabitatRecommendations("kura-kura-darat-sulcata", 160, 80, dbProducts, "juvenile");
  const sulcata = recs.find((item) => item.slug === "kura-kura-darat-sulcata");
  const enclosure = recs.find((item) => item.key.startsWith("kandang-"));
  const uvb = recs.find((item) => item.slug === "lampu-uvb-reptil-fitting-jepit");
  const substrate = recs.find((item) => item.slug === "alas-substrat-coco-husk");

  assert.equal(sulcata?.priceRupiah, 550000);
  assert.ok(enclosure);
  assert.equal(uvb?.quantity, 2);
  assert.ok(substrate);
  assert.ok((substrate?.quantity ?? 0) >= 2);

  const astRecs = buildHabitatRecommendations("kura-kura-air-ast", 120, 60, [], "baby");
  assert.ok(astRecs.some((item) => item.key === "pinset-pakan-panjang-stainless"));
  assert.ok(astRecs.some((item) => item.key === "akuarium-heavy-duty-indoor-120x60"));
});

test("createDefaultLayout stays within bounds and analyzeLayoutTips checks thermal gradient", () => {
  const landItems = createDefaultLayout("land", 100, 60);
  assert.ok(landItems.length >= 5);
  for (const item of landItems) {
    assert.ok(item.xCm >= 0 && item.xCm + item.widthCm <= 100);
    assert.ok(item.yCm >= 0 && item.yCm + item.heightCm <= 60);
  }

  const clamped = clampItemToBounds(
    { ...landItems[0], xCm: 95, yCm: 55 },
    100,
    60
  );
  assert.ok(clamped.xCm + clamped.widthCm <= 100);
  assert.ok(clamped.yCm + clamped.heightCm <= 60);

  const tips = analyzeLayoutTips("land", landItems, 100);
  assert.ok(tips.some((t) => t.includes("gradien suhu")));
});

test("buildPlannerWhatsAppAction formats custom design and disables when phone is missing", () => {
  const recs = buildHabitatRecommendations("kura-kura-air-brazil", 90, 45, [], "baby");
  const layout = createDefaultLayout("water", 90, 45);

  const disabled = buildPlannerWhatsAppAction({
    phoneNumber: "",
    speciesName: "Kura-kura Air Brazil",
    sizeTierLabel: "Baby (5 hingga 8 cm)",
    lengthCm: 90,
    widthCm: 45,
    enclosureName: "Akuarium Kaca Indoor 80 x 40 x 40 cm (Kaca 6 mm)",
    selectedItems: recs,
    canvasItems: layout,
    plannerUrl: "https://kurakita-web.vercel.app/desain-kandang",
  });
  assert.equal(disabled.enabled, false);

  const enabled = buildPlannerWhatsAppAction({
    phoneNumber: "6287741488574",
    speciesName: "Kura-kura Air Brazil",
    sizeTierLabel: "Baby (5 hingga 8 cm)",
    lengthCm: 90,
    widthCm: 45,
    enclosureName: "Akuarium Kaca Indoor 80 x 40 x 40 cm (Kaca 6 mm)",
    selectedItems: recs.slice(0, 3),
    canvasItems: layout,
    plannerUrl: "https://kurakita-web.vercel.app/desain-kandang",
  });
  assert.equal(enabled.enabled, true);
  if (enabled.enabled) {
    assert.ok(enabled.href.startsWith("https://wa.me/6287741488574?text="));
    assert.ok(enabled.message.includes("90 x 45 cm"));
    assert.ok(enabled.message.includes("Akuarium Kaca Indoor"));
    assert.ok(enabled.message.includes("Filter Air Internal Akuarium"));
  }
});
