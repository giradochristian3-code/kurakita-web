import assert from "node:assert/strict";
import test from "node:test";
import { withoutTrailingPeriod } from "../src/lib/ui-copy";

test("UI punctuation removes terminal periods while preserving prices, links and sentence boundaries", () => {
  assert.equal(withoutTrailingPeriod("Pilih habitat. Periksa spesiesnya.  "), "Pilih habitat. Periksa spesiesnya");
  assert.equal(withoutTrailingPeriod("Rp 120.000"), "Rp 120.000");
  assert.equal(withoutTrailingPeriod("https://kurakita.com"), "https://kurakita.com");
});
