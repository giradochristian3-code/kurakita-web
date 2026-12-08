import assert from "node:assert/strict";
import test from "node:test";
import { BUNDLES, getBundleBySlug } from "../src/content/bundles";
import { resolveWhatsAppAction } from "../src/lib/whatsapp";

test("bundle savings match item totals and both habitats specify exact species, feed and indoor enclosure", () => {
  assert.equal(BUNDLES.length, 4);
  const landBundles = BUNDLES.filter((b) => b.habitat === "darat");
  const waterBundles = BUNDLES.filter((b) => b.habitat === "air");
  assert.equal(landBundles.length, 2);
  assert.equal(waterBundles.length, 2);

  const brazilBundle = getBundleBySlug("paket-kura-kura-air");
  assert.ok(brazilBundle);
  assert.equal(brazilBundle.regularPrice, 1100000);
  assert.equal(brazilBundle.savings, 151000);

  for (const bundle of BUNDLES) {
    assert.equal(bundle.regularPrice, bundle.items.reduce((sum, item) => sum + item.price, 0));
    assert.equal(bundle.savings, bundle.regularPrice - bundle.product.price_rupiah);
    assert.ok(bundle.savings > 0);
    assert.ok(bundle.includedSpecies.length > 5);
    assert.ok(bundle.enclosureSpec.length > 10);
    assert.ok(bundle.items.some((item) => item.kind === "animal"));
    assert.ok(bundle.items.some((item) => item.kind === "feed"));
    assert.ok(bundle.items.some((item) => item.kind === "equipment"));
    assert.equal(getBundleBySlug(bundle.product.slug)?.product.id, bundle.product.id);
  }
  assert.equal(getBundleBySlug("unknown"), undefined);
});

test("bundle inquiry uses its package price and product URL in the existing WhatsApp flow", () => {
  const product = BUNDLES[0].product;
  const action = resolveWhatsAppAction({
    product,
    productUrl: `https://kurakita.test/produk/${product.slug}`,
    phoneNumber: "6281234567890",
  });
  assert.equal(action.enabled, true);
  if (action.enabled) {
    const message = new URL(action.href).searchParams.get("text")!;
    assert.ok(message.includes(product.name));
    assert.ok(message.includes(product.slug));
    assert.ok(message.includes("Rp 949.000"));
  }
});
