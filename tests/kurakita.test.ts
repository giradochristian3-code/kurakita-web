import assert from "node:assert/strict";
import test from "node:test";
import { getStudentIdentity } from "../src/lib/config";
import { filterProducts } from "../src/lib/filter";
import { evaluateHealth } from "../src/lib/health";
import { resolveRequestOrigin } from "../src/lib/origin";
import {
  verifyAdminWriteToken,
  verifySameOriginRequest,
} from "../src/lib/security";
import {
  formatRupiah,
  slugifyProductName,
  validateProductInput,
} from "../src/lib/validation";
import { resolveWhatsAppAction } from "../src/lib/whatsapp";

const VALID_TOKEN = "a".repeat(64);

test("validateProductInput rejects empty fields, bad price, and unknown category", () => {
  const result = validateProductInput({
    name: "ab",
    category: "ikan",
    price_rupiah: -500,
    description: "pendek",
    availability: "ready",
  });

  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.ok(result.errors.name);
    assert.ok(result.errors.category);
    assert.ok(result.errors.price_rupiah);
    assert.ok(result.errors.description);
    assert.ok(result.errors.availability);
  }
});

test("validateProductInput enforces equipment fields and clears turtle-only fields", () => {
  const missingEquip = validateProductInput({
    name: "Filter Air Internal",
    category: "equipment",
    price_rupiah: "145000",
    description: "Filter air untuk menjaga kejernihan akuarium kura-kura.",
    availability: "available",
    function_text: "",
    usage_text: "Pasang di sisi tangki.",
    compatibility_note: "Untuk tangki kura-kura air.",
  });

  assert.equal(missingEquip.ok, false);
  if (!missingEquip.ok) {
    assert.ok(missingEquip.errors.function_text);
  }

  const validEquip = validateProductInput({
    name: "Filter Air Internal",
    category: "equipment",
    price_rupiah: "145000",
    description: "Filter air untuk menjaga kejernihan akuarium kura-kura.",
    availability: "available",
    species_name: "Seharusnya dihapus",
    function_text: "Membantu menyaring kotoran air.",
    usage_text: "Pasang di sisi tangki sesuai manual.",
    compatibility_note: "Untuk tangki kura-kura air.",
    guide_key: "kebersihan",
  });

  assert.equal(validEquip.ok, true);
  if (validEquip.ok) {
    assert.equal(validEquip.data.price_rupiah, 145000);
    assert.equal(validEquip.data.species_name, null);
    assert.equal(validEquip.data.guide_key, "kebersihan");
  }
});

test("validateProductInput allows turtle without species and checks image path rules", () => {
  const validTurtle = validateProductInput({
    name: "Kura-kura Air Muda",
    category: "turtle",
    price_rupiah: 120000,
    description: "Kura-kura air sehat untuk akuarium harian.",
    availability: "available",
    image_path: "/images/products/turtle-aquatic-a.jpg",
    guide_key: "habitat",
  });
  assert.equal(validTurtle.ok, true);

  const traversal = validateProductInput({
    name: "Kura-kura Air Muda",
    category: "turtle",
    price_rupiah: 120000,
    description: "Kura-kura air dengan path foto tidak valid.",
    availability: "available",
    image_path: "/images/../secret.txt",
  });
  assert.equal(traversal.ok, false);

  const disallowedHost = validateProductInput(
    {
      name: "Kura-kura Air Muda",
      category: "turtle",
      price_rupiah: 120000,
      description: "Kura-kura air dengan host gambar tidak diizinkan.",
      availability: "available",
      image_path: "https://evil.example/pic.jpg",
    },
    ["images.kurakita.example"]
  );
  assert.equal(disallowedHost.ok, false);

  const allowedHost = validateProductInput(
    {
      name: "Kura-kura Air Muda",
      category: "turtle",
      price_rupiah: 120000,
      description: "Kura-kura air dengan host gambar diizinkan.",
      availability: "available",
      image_path: "https://images.kurakita.example/pic.jpg",
    },
    ["images.kurakita.example"]
  );
  assert.equal(allowedHost.ok, true);
});

test("verifyAdminWriteToken rejects unconfigured, short, missing, or wrong tokens", () => {
  const unconfigured = verifyAdminWriteToken("abc", "");
  assert.equal(unconfigured.ok, false);
  if (!unconfigured.ok) assert.equal(unconfigured.status, 503);

  const tooShort = verifyAdminWriteToken("short-secret", "short-secret");
  assert.equal(tooShort.ok, false);
  if (!tooShort.ok) assert.equal(tooShort.status, 503);

  const missing = verifyAdminWriteToken("", VALID_TOKEN);
  assert.equal(missing.ok, false);
  if (!missing.ok) assert.equal(missing.status, 401);

  const wrong = verifyAdminWriteToken("b".repeat(64), VALID_TOKEN);
  assert.equal(wrong.ok, false);
  if (!wrong.ok) assert.equal(wrong.status, 403);

  const valid = verifyAdminWriteToken(VALID_TOKEN, VALID_TOKEN);
  assert.equal(valid.ok, true);
});

test("verifySameOriginRequest allows matching origin and rejects cross-origin", () => {
  const sameOriginHeaders = new Headers({
    host: "kurakita.vercel.app",
    origin: "https://kurakita.vercel.app",
  });
  assert.equal(verifySameOriginRequest(sameOriginHeaders), true);

  const crossOriginHeaders = new Headers({
    host: "kurakita.vercel.app",
    origin: "https://attacker.example",
  });
  assert.equal(verifySameOriginRequest(crossOriginHeaders), false);

  const noOriginHeaders = new Headers({ host: "kurakita.vercel.app" });
  assert.equal(verifySameOriginRequest(noOriginHeaders), false);
});

test("resolveWhatsAppAction encodes punctuation and disables unavailable or unconfigured states", () => {
  const product = {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Lampu UVB 5.0 & Fitting Jepit?",
    price_rupiah: 210000,
    availability: "available" as const,
  };

  const active = resolveWhatsAppAction({
    phoneNumber: "6281234567890",
    product,
    productUrl: "https://preview-kurakita.vercel.app/produk/lampu-uvb-reptil",
  });

  assert.equal(active.enabled, true);
  if (active.enabled) {
    assert.ok(active.href.startsWith("https://wa.me/6281234567890?text="));
    const parsed = new URL(active.href);
    const decodedText = parsed.searchParams.get("text") ?? "";
    assert.ok(decodedText.includes("Lampu UVB 5.0 & Fitting Jepit?"));
    assert.ok(decodedText.includes("Rp 210.000"));
    assert.ok(
      decodedText.includes(
        "https://preview-kurakita.vercel.app/produk/lampu-uvb-reptil"
      )
    );
  }

  const unavailable = resolveWhatsAppAction({
    phoneNumber: "6281234567890",
    product: { ...product, availability: "unavailable" },
    productUrl: "https://preview-kurakita.vercel.app/produk/lampu-uvb-reptil",
  });
  assert.equal(unavailable.enabled, false);

  const missingPhone = resolveWhatsAppAction({
    phoneNumber: "",
    product,
    productUrl: "https://preview-kurakita.vercel.app/produk/lampu-uvb-reptil",
  });
  assert.equal(missingPhone.enabled, false);

  const invalidPhone = resolveWhatsAppAction({
    phoneNumber: "+62 812-3456-7890",
    product,
    productUrl: "https://preview-kurakita.vercel.app/produk/lampu-uvb-reptil",
  });
  assert.equal(invalidPhone.enabled, false);
});

test("evaluateHealth returns 200 on success and 503 without leaking secrets on failure", async () => {
  const fixedNow = new Date("2026-12-09T13:20:00.000Z");
  const okRes = await evaluateHealth(async () => {}, fixedNow);
  assert.equal(okRes.httpStatus, 200);
  assert.deepEqual(okRes.body, {
    status: "ok",
    health: "healthy",
    database: "connected",
    timestamp: "2026-12-09T13:20:00.000Z",
  });

  const failRes = await evaluateHealth(async () => {
    throw new Error("postgres://secret:pass@db.internal:5432/app failed");
  }, fixedNow);
  assert.equal(failRes.httpStatus, 503);
  assert.deepEqual(failRes.body, {
    status: "error",
    health: "unhealthy",
    database: "unavailable",
    timestamp: "2026-12-09T13:20:00.000Z",
  });
  assert.ok(!JSON.stringify(failRes.body).includes("secret"));
});

test("utility helpers format rupiah, slugify names, resolve origin, and flag missing identity", () => {
  assert.equal(formatRupiah(145000), "Rp 145.000");
  assert.equal(
    slugifyProductName("Filter Air & Busa Internal!"),
    "filter-air-busa-internal"
  );

  const origin = resolveRequestOrigin(
    new Headers({
      "x-forwarded-proto": "https",
      "x-forwarded-host": "kurakita-git-feat.vercel.app",
    })
  );
  assert.equal(origin, "https://kurakita-git-feat.vercel.app");

  const unconfigured = getStudentIdentity({});
  assert.equal(unconfigured.isConfigured, false);

  const configured = getStudentIdentity({
    STUDENT_NAME: "Girado Christian",
    STUDENT_NIM: "231011400001",
  });
  assert.equal(configured.isConfigured, true);
  assert.equal(configured.name, "Girado Christian");
});

test("filterProducts combines keyword search and category filter cleanly", () => {
  const sample = [
    {
      id: "1",
      slug: "kura-kura-air-muda",
      name: "Kura-kura Air Muda",
      category: "turtle" as const,
      price_rupiah: 120000,
      description: "Kura-kura air sehat untuk akuarium.",
      image_path: null,
      availability: "available" as const,
      species_name: "Red-eared slider",
      scientific_name: "Trachemys scripta elegans",
      size_note: null,
      origin_note: null,
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: null,
      is_demo: false,
      created_at: "2026-12-06T00:00:00Z",
      updated_at: "2026-12-06T00:00:00Z",
    },
    {
      id: "2",
      slug: "filter-air-internal",
      name: "Filter Air Internal",
      category: "equipment" as const,
      price_rupiah: 145000,
      description: "Menjaga kejernihan air akuarium.",
      image_path: null,
      availability: "available" as const,
      species_name: null,
      scientific_name: null,
      size_note: null,
      origin_note: null,
      function_text: "Menyaring kotoran air.",
      usage_text: "Pasang di dinding kaca.",
      compatibility_note: "Tangki kura-kura air.",
      guide_key: "kebersihan",
      is_demo: false,
      created_at: "2026-12-06T00:00:00Z",
      updated_at: "2026-12-06T00:00:00Z",
    },
  ];

  assert.equal(
    filterProducts(sample, { query: "", category: "all" }).length,
    2
  );
  assert.equal(
    filterProducts(sample, { query: "", category: "turtle" }).length,
    1
  );
  assert.equal(
    filterProducts(sample, { query: "filter", category: "equipment" })[0]?.id,
    "2"
  );
  assert.equal(
    filterProducts(sample, { query: "filter", category: "turtle" }).length,
    0
  );
  assert.equal(
    filterProducts(sample, { query: "trachemys", category: "all" })[0]?.id,
    "1"
  );
});

test("land and water views use explicit habitat words in turtle product names", () => {
  const base = {
    id: "water",
    slug: "kura-kura-air-muda",
    name: "Kura-kura Air Muda",
    category: "turtle" as const,
    price_rupiah: 120000,
    description: "Kura-kura untuk dipelihara sesuai spesies.",
    image_path: null,
    availability: "available" as const,
    species_name: null,
    scientific_name: null,
    size_note: null,
    origin_note: null,
    function_text: null,
    usage_text: null,
    compatibility_note: null,
    guide_key: null,
    is_demo: false,
    created_at: "2026-12-07T00:00:00Z",
    updated_at: "2026-12-07T00:00:00Z",
  };
  const products = [
    base,
    { ...base, id: "land", slug: "kura-kura-darat-muda", name: "Kura-kura Darat Muda" },
    { ...base, id: "unknown", slug: "kura-kura-muda", name: "Kura-kura Muda" },
  ];
  assert.deepEqual(filterProducts(products, { query: "", category: "water" }).map((item) => item.id), ["water"]);
  assert.deepEqual(filterProducts(products, { query: "", category: "land" }).map((item) => item.id), ["land"]);
  assert.equal(filterProducts(products, { query: "", category: "turtle" }).length, 3);
});
