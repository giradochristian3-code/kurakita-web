import type { Product } from "@/lib/types";

type BundleItem = { name: string; price: number; kind: "animal" | "feed" | "equipment" };

export interface ProductBundle {
  product: Product;
  items: BundleItem[];
  regularPrice: number;
  savings: number;
  habitat: "darat" | "air";
  includedSpecies: string;
  includedSpeciesSlug: string;
  recommendedSizeNote: string;
  enclosureSpec: string;
}

function createBundle(config: {
  id: string;
  slug: string;
  name: string;
  habitat: "darat" | "air";
  includedSpecies: string;
  includedSpeciesSlug: string;
  recommendedSizeNote: string;
  enclosureSpec: string;
  price: number;
  image: string;
  items: BundleItem[];
}): ProductBundle {
  const regularPrice = config.items.reduce((sum, item) => sum + item.price, 0);
  const product: Product = {
    id: config.id,
    slug: config.slug,
    name: config.name,
    category: "turtle",
    price_rupiah: config.price,
    description: `${config.name} berisi 1 ekor ${config.includedSpecies} (${config.recommendedSizeNote}), ${config.enclosureSpec}, pakan awal, dan perlengkapan habitat lengkap dalam satu pembelian lebih hemat.`,
    image_path: config.image,
    availability: "available",
    species_name: config.includedSpecies,
    scientific_name: null,
    size_note: config.recommendedSizeNote,
    origin_note: "Paket starter KuraKita, konfirmasi ketersediaan stok individu via WhatsApp",
    function_text: null,
    usage_text: null,
    compatibility_note: null,
    guide_key: "kenali-jenis",
    is_demo: false,
    created_at: "2026-12-07T00:00:00Z",
    updated_at: "2026-12-08T00:00:00Z",
  };
  return {
    product,
    items: config.items,
    regularPrice,
    savings: regularPrice - config.price,
    habitat: config.habitat,
    includedSpecies: config.includedSpecies,
    includedSpeciesSlug: config.includedSpeciesSlug,
    recommendedSizeNote: config.recommendedSizeNote,
    enclosureSpec: config.enclosureSpec,
  };
}

export const BUNDLES: ProductBundle[] = [
  createBundle({
    id: "paket-air",
    slug: "paket-kura-kura-air",
    name: "Paket Starter Kura-kura Air Brazil",
    habitat: "air",
    includedSpecies: "Kura-kura Air Brazil (Red-eared Slider)",
    includedSpeciesSlug: "kura-kura-air-brazil",
    recommendedSizeNote: "Baby 5 hingga 7 cm (cocok pemula)",
    enclosureSpec: "Akuarium kaca indoor 80 x 40 x 40 cm (kaca 6 mm)",
    price: 949000,
    image: "/images/kurakita-hero.webp",
    items: [
      { name: "1x Kura-kura Air Brazil (Red-eared Slider) 5-7 cm", price: 120000, kind: "animal" },
      { name: "Pakan pelet harian kura-kura air", price: 55000, kind: "feed" },
      { name: "Akuarium kaca indoor 80 x 40 x 40 cm (6 mm)", price: 295000, kind: "equipment" },
      { name: "Filter air internal akuarium", price: 145000, kind: "equipment" },
      { name: "Platform berjemur batu slate", price: 95000, kind: "equipment" },
      { name: "Lampu UVB reptil dan fitting jepit", price: 210000, kind: "equipment" },
      { name: "Lampu pemanas area berjemur", price: 115000, kind: "equipment" },
      { name: "Termometer probe digital", price: 65000, kind: "equipment" },
    ],
  }),
  createBundle({
    id: "paket-air-musk",
    slug: "paket-kura-kura-air-musk",
    name: "Paket Indoor Kura-kura Air Common Musk",
    habitat: "air",
    includedSpecies: "Kura-kura Air Common Musk",
    includedSpeciesSlug: "kura-kura-air-common-musk",
    recommendedSizeNote: "Baby 4 hingga 6 cm (ukuran dewasa ringkas 8-13 cm)",
    enclosureSpec: "Akuarium kaca indoor 80 x 40 x 40 cm (kaca 6 mm)",
    price: 1190000,
    image: "/images/products/turtle-musk.jpg",
    items: [
      { name: "1x Kura-kura Air Common Musk 4-6 cm", price: 385000, kind: "animal" },
      { name: "Pakan pelet harian kura-kura air", price: 55000, kind: "feed" },
      { name: "Akuarium kaca indoor 80 x 40 x 40 cm (6 mm)", price: 295000, kind: "equipment" },
      { name: "Filter air internal akuarium", price: 145000, kind: "equipment" },
      { name: "Platform berjemur batu slate", price: 95000, kind: "equipment" },
      { name: "Lampu UVB reptil dan fitting jepit", price: 210000, kind: "equipment" },
      { name: "Lampu pemanas area berjemur", price: 115000, kind: "equipment" },
      { name: "Termometer probe digital", price: 65000, kind: "equipment" },
    ],
  }),
  createBundle({
    id: "paket-darat",
    slug: "paket-kura-kura-darat",
    name: "Paket Starter Kura-kura Darat Sulcata",
    habitat: "darat",
    includedSpecies: "Kura-kura Darat Sulcata",
    includedSpeciesSlug: "kura-kura-darat-sulcata",
    recommendedSizeNote: "Baby 5 hingga 6 cm (kandang awal indoor)",
    enclosureSpec: "Kandang meja kayu indoor 100 x 60 cm",
    price: 1399000,
    image: "/images/products/tortoise-sulcata.jpg",
    items: [
      { name: "1x Kura-kura Darat Sulcata Baby 5-6 cm", price: 650000, kind: "animal" },
      { name: "Pakan berserat awal kura-kura darat", price: 75000, kind: "feed" },
      { name: "Kandang meja kayu indoor 100 x 60 cm", price: 350000, kind: "equipment" },
      { name: "Lampu UVB reptil dan fitting jepit", price: 210000, kind: "equipment" },
      { name: "Lampu pemanas area berjemur", price: 115000, kind: "equipment" },
      { name: "Termometer probe digital", price: 65000, kind: "equipment" },
      { name: "Wadah minum dan rendam dangkal", price: 35000, kind: "equipment" },
      { name: "Rumah berlindung (hide) kayu", price: 50000, kind: "equipment" },
    ],
  }),
  createBundle({
    id: "paket-darat-russian",
    slug: "paket-kura-kura-darat-russian",
    name: "Paket Indoor Kura-kura Darat Russian",
    habitat: "darat",
    includedSpecies: "Kura-kura Darat Russian (Horsfield)",
    includedSpeciesSlug: "kura-kura-darat-russian",
    recommendedSizeNote: "Juvenile 7 hingga 9 cm (ukuran dewasa ringkas 15-20 cm)",
    enclosureSpec: "Kandang meja kayu indoor 100 x 60 cm",
    price: 1990000,
    image: "/images/products/tortoise-russian.jpg",
    items: [
      { name: "1x Kura-kura Darat Russian (Horsfield) 7-9 cm", price: 1250000, kind: "animal" },
      { name: "Pakan berserat awal kura-kura darat", price: 75000, kind: "feed" },
      { name: "Kandang meja kayu indoor 100 x 60 cm", price: 350000, kind: "equipment" },
      { name: "Lampu UVB reptil dan fitting jepit", price: 210000, kind: "equipment" },
      { name: "Lampu pemanas area berjemur", price: 115000, kind: "equipment" },
      { name: "Termometer probe digital", price: 65000, kind: "equipment" },
      { name: "Wadah minum dan rendam dangkal", price: 35000, kind: "equipment" },
      { name: "Rumah berlindung (hide) kayu", price: 50000, kind: "equipment" },
    ],
  }),
];

export function getBundleBySlug(slug: string) {
  return BUNDLES.find((bundle) => bundle.product.slug === slug);
}
