import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ProductSpecifications } from "../src/components/ProductSpecifications";
import type { Product } from "../src/lib/types";
import { ProductImage } from "../src/components/ProductImage";

const product = {
  category: "turtle",
  species_name: null,
  scientific_name: null,
  size_note: "4 hingga 6 cm",
  origin_note: "   ",
} as Product;

test("product specifications omit empty fields instead of presenting missing data as a specification", () => {
  const html = renderToStaticMarkup(createElement(ProductSpecifications, { product }));
  assert.match(html, /Ukuran/);
  assert.match(html, /4 hingga 6 cm/);
  assert.doesNotMatch(html, /Nama jenis|Nama ilmiah|Asal|Belum dicantumkan/);
});

test("product specifications disappear when every relevant field is empty", () => {
  const html = renderToStaticMarkup(createElement(ProductSpecifications, {
    product: { ...product, size_note: null },
  }));
  assert.equal(html, "");
});

test("equipment specifications use equipment fields and scientific names retain styling and taxonomic punctuation", () => {
  const equipment = renderToStaticMarkup(createElement(ProductSpecifications, {
    product: { ...product, category: "equipment", function_text: "Sirkulasi air", usage_text: null, compatibility_note: null },
  }));
  assert.match(equipment, /Sirkulasi air/);
  assert.doesNotMatch(equipment, /Ukuran|Cara pakai|Kecocokan/);
  const turtle = renderToStaticMarkup(createElement(ProductSpecifications, {
    product: { ...product, scientific_name: "Trachemys sp." },
  }));
  assert.match(turtle, /class="scientific-name"/);
  assert.match(turtle, />Trachemys sp\.<\/dd>/);
});

test("local product images with a query string bypass the optimizer restriction", () => {
  const html = renderToStaticMarkup(createElement(ProductImage, {
    src: "/images/products/equip-water-filter.jpg?v=2",
    productName: "Filter air",
  }));
  assert.match(html, /src="\/images\/products\/equip-water-filter\.jpg\?v=2"/);
  assert.doesNotMatch(html, /srcSet=/);
});
