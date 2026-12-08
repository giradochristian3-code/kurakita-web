import type { Product } from "@/lib/types";

type BundleItem = { name: string; price: number; kind: "animal" | "feed" | "equipment" };

function createBundle(habitat: "darat" | "air", price: number, image: string, items: BundleItem[]) {
  const regularPrice = items.reduce((sum, item) => sum + item.price, 0);
  const name = `Paket Kura-kura ${habitat === "air" ? "Air" : "Darat"}`;
  const product: Product = {
    id: `paket-${habitat}`,
    slug: `paket-kura-kura-${habitat}`,
    name,
    category: "turtle",
    price_rupiah: price,
    description: `${name} berisi satu kura-kura, pakan, dan perlengkapan habitat dalam satu pembelian. Konfirmasikan jenis kura-kura, ukuran habitat, serta ketersediaan isi paket sebelum memesan.`,
    image_path: image,
    availability: "available",
    species_name: null, scientific_name: null, size_note: null, origin_note: null,
    function_text: null, usage_text: null, compatibility_note: null,
    guide_key: "kenali-jenis",
    is_demo: true,
    created_at: "2026-12-07T00:00:00Z", updated_at: "2026-12-07T00:00:00Z",
  };
  return { product, items, regularPrice, savings: regularPrice - price, habitat };
}

// Local sample offers and prices were requested by the owner; these do not create database inventory.
export const BUNDLES = [
  createBundle("air", 949000, "/images/kurakita-hero.webp", [
    { name: "Kura-kura air muda", price: 120000, kind: "animal" },
    { name: "Pakan pelet harian", price: 55000, kind: "feed" },
    { name: "Akuarium", price: 295000, kind: "equipment" },
    { name: "Filter air internal", price: 145000, kind: "equipment" },
    { name: "Platform berjemur", price: 95000, kind: "equipment" },
    { name: "Lampu UVB dan fitting", price: 210000, kind: "equipment" },
    { name: "Lampu pemanas", price: 115000, kind: "equipment" },
    { name: "Termometer", price: 65000, kind: "equipment" },
  ]),
  createBundle("darat", 1399000, "/images/kurakita-land-category.webp", [
    { name: "Kura-kura darat", price: 650000, kind: "animal" },
    { name: "Pakan sesuai jenis kura-kura", price: 75000, kind: "feed" },
    { name: "Kandang darat", price: 350000, kind: "equipment" },
    { name: "Lampu UVB dan fitting", price: 210000, kind: "equipment" },
    { name: "Lampu pemanas", price: 115000, kind: "equipment" },
    { name: "Termometer", price: 65000, kind: "equipment" },
    { name: "Wadah air dangkal", price: 35000, kind: "equipment" },
    { name: "Tempat berlindung", price: 50000, kind: "equipment" },
  ]),
];

export function getBundleBySlug(slug: string) {
  return BUNDLES.find(bundle => bundle.product.slug === slug);
}
