import assert from "node:assert/strict";
import test from "node:test";
import { BUNDLES, getBundleBySlug } from "../src/content/bundles";
import { resolveWhatsAppAction } from "../src/lib/whatsapp";

test("bundle savings match item totals and both habitats include an animal, feed and habitat equipment", () => {
  assert.equal(BUNDLES.length, 2);
  assert.equal(BUNDLES[0].regularPrice, 1100000);
  assert.equal(BUNDLES[0].savings, 151000);
  for (const bundle of BUNDLES) {
    assert.equal(bundle.regularPrice, bundle.items.reduce((sum, item) => sum + item.price, 0));
    assert.equal(bundle.savings, bundle.regularPrice - bundle.product.price_rupiah);
    assert.ok(bundle.savings > 0);
    assert.ok(bundle.items.some(item => item.kind === "animal"));
    assert.ok(bundle.items.some(item => item.kind === "feed"));
    assert.ok(bundle.items.some(item => item.kind === "equipment"));
    assert.equal(getBundleBySlug(bundle.product.slug)?.product.id, bundle.product.id);
  }
  assert.equal(getBundleBySlug("unknown"), undefined);
});

test("bundle inquiry uses its package price and product URL in the existing WhatsApp flow", () => {
  const product = BUNDLES[0].product;
  const action = resolveWhatsAppAction({ product, productUrl: `https://kurakita.test/produk/${product.slug}`, phoneNumber: "6281234567890" });
  assert.equal(action.enabled, true);
  if (action.enabled) {
    const message = new URL(action.href).searchParams.get("text")!;
    assert.ok(message.includes(product.name));
    assert.ok(message.includes(product.slug));
    assert.ok(message.includes("Rp 949.000"));
  }
});
