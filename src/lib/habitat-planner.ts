import { SPECIES_CATALOG, type SpeciesCatalogEntry } from "@/content/species";
import type { Product } from "@/lib/types";
import { formatRupiah } from "@/lib/validation";
import { isValidWhatsAppNumber, type WhatsAppActionState } from "@/lib/whatsapp";

export const HABITAT_LIMITS = {
  minLengthCm: 40,
  maxLengthCm: 400,
  minWidthCm: 30,
  maxWidthCm: 250,
} as const;

export type HabitatType = "land" | "water";
export type TurtleSizeTier = "baby" | "juvenile" | "adult";
export type SpaceStatus = "ideal" | "compact" | "too_small";

export interface TurtleSizeOption {
  id: TurtleSizeTier;
  label: string;
  rangeText: string;
}

export const TURTLE_SIZE_OPTIONS: TurtleSizeOption[] = [
  { id: "baby", label: "Baby", rangeText: "5 hingga 8 cm" },
  { id: "juvenile", label: "Remaja", rangeText: "10 hingga 18 cm" },
  { id: "adult", label: "Dewasa", rangeText: "> 20 cm" },
];

export interface SpeciesSpaceProfile {
  slug: string;
  minLengthCm: number;
  minWidthCm: number;
  idealLengthCm: number;
  idealWidthCm: number;
  adultMinLengthCm: number;
  adultMinWidthCm: number;
  growthNote: string;
  sizeRecommendationNote: string;
}

export const SPECIES_SPACE_PROFILES: Record<string, SpeciesSpaceProfile> = {
  "kura-kura-darat-sulcata": {
    slug: "kura-kura-darat-sulcata",
    minLengthCm: 90,
    minWidthCm: 55,
    idealLengthCm: 140,
    idealWidthCm: 80,
    adultMinLengthCm: 220,
    adultMinWidthCm: 120,
    growthNote:
      "Kandang indoor hanya untuk tahap baby hingga remaja awal. Saat dewasa Sulcata dapat melampaui 60 cm dan membutuhkan area outdoor luas berpagar kokoh.",
    sizeRecommendationNote:
      "Untuk lahan indoor 100 x 60 cm, mulai dari Sulcata Baby (5-6 cm). Jika memilih remaja/dewasa, siapkan ruang minimal 150 hingga 220+ cm.",
  },
  "kura-kura-darat-pardalis": {
    slug: "kura-kura-darat-pardalis",
    minLengthCm: 90,
    minWidthCm: 55,
    idealLengthCm: 130,
    idealWidthCm: 75,
    adultMinLengthCm: 180,
    adultMinWidthCm: 100,
    growthNote:
      "Cocok untuk kandang kering hangat tahap awal hingga remaja. Siapkan perluasan ruang saat panjang tempurung mendekati dewasa (30 hingga 45 cm).",
    sizeRecommendationNote:
      "Ideal dimulai dari ukuran Baby (5-7 cm) pada kandang meja indoor 100 x 60 cm, lalu naik ke 140 x 80 cm saat remaja.",
  },
  "kura-kura-darat-redfoot": {
    slug: "kura-kura-darat-redfoot",
    minLengthCm: 85,
    minWidthCm: 50,
    idealLengthCm: 120,
    idealWidthCm: 70,
    adultMinLengthCm: 160,
    adultMinWidthCm: 90,
    growthNote:
      "Red-foot membutuhkan kelembapan sedang, sudut teduh, dan ruang jelajah yang memisahkan titik hangat dari tempat berlindung.",
    sizeRecommendationNote:
      "Baby (6-7 cm) nyaman di kandang indoor 100 x 60 cm; dewasa (25-35 cm) disarankan minimal 160 x 90 cm.",
  },
  "kura-kura-darat-russian": {
    slug: "kura-kura-darat-russian",
    minLengthCm: 75,
    minWidthCm: 45,
    idealLengthCm: 110,
    idealWidthCm: 60,
    adultMinLengthCm: 120,
    adultMinWidthCm: 60,
    growthNote:
      "Salah satu kura-kura darat paling ringkas (dewasa 15 hingga 20 cm), tetap membutuhkan dinding kandang kokoh setinggi minimal 30 cm karena suka memanjat dan menggali.",
    sizeRecommendationNote:
      "Sangat cocok untuk kandang meja indoor 100 x 60 cm hingga 120 x 60 cm dari tahap juvenile sampai dewasa.",
  },
  "kura-kura-darat-hermann": {
    slug: "kura-kura-darat-hermann",
    minLengthCm: 75,
    minWidthCm: 45,
    idealLengthCm: 110,
    idealWidthCm: 60,
    adultMinLengthCm: 120,
    adultMinWidthCm: 60,
    growthNote:
      "Ukuran dewasa tetap ringkas (15 hingga 20 cm), sangat sesuai untuk kandang meja kayu indoor dengan lampu UVB dan ventilasi terbuka.",
    sizeRecommendationNote:
      "Baby (6-7 cm) hingga dewasa nyaman di kandang meja kayu indoor 100 x 60 cm sampai 120 x 60 cm.",
  },
  "kura-kura-darat-aldabra": {
    slug: "kura-kura-darat-aldabra",
    minLengthCm: 120,
    minWidthCm: 70,
    idealLengthCm: 180,
    idealWidthCm: 100,
    adultMinLengthCm: 300,
    adultMinWidthCm: 180,
    growthNote:
      "Aldabra adalah kura-kura raksasa (dewasa > 90 cm, bobot > 100 kg). Kandang indoor hanya sementara saat baby; wajib lahan halaman outdoor sangat luas saat remaja hingga dewasa.",
    sizeRecommendationNote:
      "Hanya mulai dari Baby (8-10 cm) bila ruang awal indoor minimal 120 x 70 cm dan Anda sudah menyiapkan lahan halaman outdoor > 300 x 180 cm untuk masa dewasa.",
  },
  "kura-kura-air-brazil": {
    slug: "kura-kura-air-brazil",
    minLengthCm: 75,
    minWidthCm: 40,
    idealLengthCm: 110,
    idealWidthCm: 50,
    adultMinLengthCm: 130,
    adultMinWidthCm: 60,
    growthNote:
      "Brazil tumbuh cepat hingga 20-28 cm. Akuarium panjang membantu menjaga air tetap jernih dan memberi jalur renang lega.",
    sizeRecommendationNote:
      "Baby (5-7 cm) cocok di akuarium 80 x 40 cm; remaja naik ke 100 x 50 cm; dewasa minimal 130 x 60 cm.",
  },
  "kura-kura-air-ambon": {
    slug: "kura-kura-air-ambon",
    minLengthCm: 70,
    minWidthCm: 40,
    idealLengthCm: 100,
    idealWidthCm: 50,
    adultMinLengthCm: 120,
    adultMinWidthCm: 55,
    growthNote:
      "Bersifat semi-akuatik sehingga membutuhkan porsi daratan kering landai yang luas dan kedalaman air dangkal hingga sedang agar mudah mengambil napas.",
    sizeRecommendationNote:
      "Juvenile (8-10 cm) nyaman di akuarium semi-akuatik 80 x 40 cm hingga 100 x 50 cm dengan 35-40% area daratan landai.",
  },
  "kura-kura-air-common-musk": {
    slug: "kura-kura-air-common-musk",
    minLengthCm: 60,
    minWidthCm: 35,
    idealLengthCm: 90,
    idealWidthCm: 45,
    adultMinLengthCm: 90,
    adultMinWidthCm: 45,
    growthNote:
      "Common Musk berukuran dewasa kecil (8 hingga 13 cm), pilihan paling hemat ruang untuk akuarium indoor dengan kayu atau batu pijakan menuju permukaan.",
    sizeRecommendationNote:
      "Baby (4-6 cm) sampai dewasa (8-13 cm) sangat nyaman di akuarium kaca indoor 80 x 40 cm hingga 90 x 45 cm.",
  },
  "kura-kura-air-mississippi-map": {
    slug: "kura-kura-air-mississippi-map",
    minLengthCm: 75,
    minWidthCm: 40,
    idealLengthCm: 110,
    idealWidthCm: 50,
    adultMinLengthCm: 120,
    adultMinWidthCm: 55,
    growthNote:
      "Perenang lincah yang sensitif terhadap kualitas air, membutuhkan filtrasi kuat serta platform berjemur yang benar-benar kering.",
    sizeRecommendationNote:
      "Baby (5-7 cm) cocok di akuarium 80 x 40 cm; remaja-dewasa disarankan 100 x 50 cm sampai 120 x 55 cm.",
  },
  "kura-kura-air-cst": {
    slug: "kura-kura-air-cst",
    minLengthCm: 90,
    minWidthCm: 45,
    idealLengthCm: 130,
    idealWidthCm: 60,
    adultMinLengthCm: 180,
    adultMinWidthCm: 80,
    growthNote:
      "CST tumbuh besar (25-45 cm) dengan gigitan sangat kuat. Wajib akuarium kaca tebal bertutup pengaman atau bak kolam fiber kokoh saat remaja hingga dewasa.",
    sizeRecommendationNote:
      "Baby (6-8 cm) butuh minimal 90 x 45 cm kaca tebal; remaja minimal 120 x 60 cm; dewasa wajib bak kolam/akuarium heavy-duty >= 180 x 80 cm.",
  },
  "kura-kura-air-ast": {
    slug: "kura-kura-air-ast",
    minLengthCm: 100,
    minWidthCm: 50,
    idealLengthCm: 150,
    idealWidthCm: 70,
    adultMinLengthCm: 220,
    adultMinWidthCm: 100,
    growthNote:
      "AST tumbuh sangat besar (bisa > 50-70 cm) dengan kekuatan gigitan ekstrem. Tidak cocok untuk akuarium tipis; saat dewasa wajib kolam/bak heavy-duty sangat luas dan aman.",
    sizeRecommendationNote:
      "Baby (6-8 cm) minimal akuarium heavy-duty 100 x 50 cm (kaca >= 10 mm) bertutup terkunci; dewasa wajib kolam fiber/beton >= 220 x 100 cm.",
  },
};

export interface IndoorEnclosureRecommendation {
  key: string;
  name: string;
  dimensionsSpec: string;
  materialSpec: string;
  priceRupiah: number;
  reason: string;
}

export interface SpaceEvaluation {
  status: SpaceStatus;
  areaCm2: number;
  areaM2: number;
  requiredMinLengthCm: number;
  requiredMinWidthCm: number;
  headline: string;
  summary: string;
  growthNote: string;
  sizeRecommendationNote: string;
  suggestedAlternativeSlug: string | null;
  enclosure: IndoorEnclosureRecommendation;
  profile: SpeciesSpaceProfile;
}

export function clampDimensions(lengthCm: number, widthCm: number): {
  lengthCm: number;
  widthCm: number;
} {
  const safeLength = Number.isFinite(lengthCm)
    ? Math.round(
        Math.min(HABITAT_LIMITS.maxLengthCm, Math.max(HABITAT_LIMITS.minLengthCm, lengthCm))
      )
    : 100;
  const safeWidth = Number.isFinite(widthCm)
    ? Math.round(
        Math.min(HABITAT_LIMITS.maxWidthCm, Math.max(HABITAT_LIMITS.minWidthCm, widthCm))
      )
    : 60;
  return { lengthCm: safeLength, widthCm: safeWidth };
}

export function getSpeciesEntry(slug: string): SpeciesCatalogEntry {
  return (
    SPECIES_CATALOG.find((entry) => entry.product.slug === slug) ?? SPECIES_CATALOG[0]
  );
}

export function recommendIndoorEnclosure(
  entry: SpeciesCatalogEntry,
  sizeTier: TurtleSizeTier,
  lengthCm: number,
  widthCm: number
): IndoorEnclosureRecommendation {
  if (entry.habitat === "land") {
    const isGiantOrLarge =
      entry.product.slug === "kura-kura-darat-aldabra" ||
      (entry.product.slug === "kura-kura-darat-sulcata" && sizeTier === "adult") ||
      lengthCm >= 180;

    if (isGiantOrLarge) {
      return {
        key: "kandang-indoor-custom-besar",
        name: "Kandang Indoor / Semi-Outdoor Custom Berdinding Kokoh",
        dimensionsSpec: `${Math.max(180, lengthCm)} x ${Math.max(100, widthCm)} x tinggi 45 cm`,
        materialSpec: "Rangka kayu solid / bata ringan tahan dorong, ventilasi terbuka + dudukan lampu ganda",
        priceRupiah: 1250000,
        reason:
          "Kura-kura darat berukuran besar atau lahan luas memerlukan dinding tinggi dan rangka ekstra kuat agar tidak mudah didorong atau dipanjat.",
      };
    }

    if (lengthCm >= 120 || sizeTier !== "baby") {
      return {
        key: "kandang-meja-kayu-indoor-140x80",
        name: "Kandang Meja Kayu Indoor (Tortoise Table) 140 x 80 cm",
        dimensionsSpec: "140 x 80 x tinggi 35 cm (atau sesuai lahan)",
        materialSpec: "Kayu lapis finishing tahan lembap, alas pelapis kedap air, atas terbuka berjaring opsional",
        priceRupiah: 580000,
        reason:
          "Memberi pemisahan zona hangat dan zona teduh yang lega untuk kura-kura darat remaja atau ruang indoor menengah.",
      };
    }

    return {
      key: "kandang-meja-kayu-indoor-100x60",
      name: "Kandang Meja Kayu Indoor (Tortoise Table) 100 x 60 cm",
      dimensionsSpec: "100 x 60 x tinggi 30 cm",
      materialSpec: "Kayu solid/multipleks berlapis pelindung lembap, sirkulasi udara baik, cocok di dalam ruangan",
      priceRupiah: 350000,
      reason:
        "Ukuran ideal untuk kura-kura darat baby atau spesies ringkas seperti Russian dan Hermann's di dalam ruangan.",
    };
  }

  const isHeavyDuty =
    entry.cautionLevel === "high" || sizeTier === "adult" || lengthCm >= 120;

  if (isHeavyDuty) {
    return {
      key: "akuarium-heavy-duty-indoor-120x60",
      name: "Akuarium Kaca Heavy-Duty / Bak Kolam Indoor + Tutup Pengaman",
      dimensionsSpec: `${Math.max(120, lengthCm)} x ${Math.max(60, widthCm)} x tinggi 55 cm`,
      materialSpec:
        entry.cautionLevel === "high"
          ? "Kaca tebal 10 hingga 12 mm (atau bak fiber tebal) wajib dilengkapi tutup berpengunci aman"
          : "Kaca tebal 10 mm dengan sabuk penguat atas dan sirkulasi filtrasi besar",
      priceRupiah: 950000,
      reason:
        entry.cautionLevel === "high"
          ? "Wajib kaca tebal / bak heavy-duty bertutup pengaman untuk CST & AST karena bobot tubuh besar dan risiko gigitan tinggi."
          : "Menahan volume air besar dengan stabil untuk kura-kura air dewasa atau akuarium indoor panjang.",
    };
  }

  if (lengthCm >= 95 || sizeTier === "juvenile") {
    return {
      key: "akuarium-kaca-indoor-100x50",
      name: "Akuarium Kaca Indoor 100 x 50 x 50 cm (Kaca 8 mm)",
      dimensionsSpec: "100 x 50 x tinggi 50 cm",
      materialSpec: "Kaca bening 8 mm dengan lem silikon akuarium dan alas busa peredam",
      priceRupiah: 495000,
      reason:
        "Ruang berenang lega dan stabil untuk kura-kura air remaja seperti Brazil, Ambon, atau Mississippi Map.",
    };
  }

  return {
    key: "akuarium-kaca-indoor-80x40",
    name: "Akuarium Kaca Indoor 80 x 40 x 40 cm (Kaca 6 mm)",
    dimensionsSpec: "80 x 40 x tinggi 40 cm",
    materialSpec: "Kaca bening 6 mm rapi untuk ruang tamu atau kamar, mudah dipasangi lampu jepit dan filter",
    priceRupiah: 295000,
    reason:
      "Pilihan indoor ringkas untuk kura-kura air baby atau spesies dewasa kecil seperti Common Musk.",
  };
}

export function evaluateHabitatSpace(
  speciesSlug: string,
  rawLengthCm: number,
  rawWidthCm: number,
  sizeTier: TurtleSizeTier = "baby"
): SpaceEvaluation {
  const entry = getSpeciesEntry(speciesSlug);
  const { lengthCm, widthCm } = clampDimensions(rawLengthCm, rawWidthCm);
  const profile =
    SPECIES_SPACE_PROFILES[entry.product.slug] ?? SPECIES_SPACE_PROFILES["kura-kura-darat-sulcata"];

  const requiredMinLengthCm =
    sizeTier === "adult"
      ? profile.adultMinLengthCm
      : sizeTier === "juvenile"
        ? Math.round((profile.minLengthCm + profile.adultMinLengthCm) / 2)
        : profile.minLengthCm;

  const requiredMinWidthCm =
    sizeTier === "adult"
      ? profile.adultMinWidthCm
      : sizeTier === "juvenile"
        ? Math.round((profile.minWidthCm + profile.adultMinWidthCm) / 2)
        : profile.minWidthCm;

  const targetIdealLengthCm =
    sizeTier === "adult"
      ? Math.round(profile.adultMinLengthCm * 1.15)
      : sizeTier === "juvenile"
        ? Math.max(profile.idealLengthCm, Math.round(requiredMinLengthCm * 1.15))
        : profile.idealLengthCm;

  const targetIdealWidthCm =
    sizeTier === "adult"
      ? Math.round(profile.adultMinWidthCm * 1.1)
      : sizeTier === "juvenile"
        ? Math.max(profile.idealWidthCm, Math.round(requiredMinWidthCm * 1.1))
        : profile.idealWidthCm;

  const areaCm2 = lengthCm * widthCm;
  const areaM2 = Number((areaCm2 / 10_000).toFixed(2));
  const minArea = requiredMinLengthCm * requiredMinWidthCm;
  const idealArea = targetIdealLengthCm * targetIdealWidthCm;

  const enclosure = recommendIndoorEnclosure(entry, sizeTier, lengthCm, widthCm);
  const sizeLabel =
    TURTLE_SIZE_OPTIONS.find((opt) => opt.id === sizeTier)?.label.toLowerCase() ?? "baby";

  if (lengthCm < requiredMinLengthCm || widthCm < requiredMinWidthCm || areaCm2 < minArea) {
    const suggestedAlternativeSlug =
      entry.habitat === "land"
        ? entry.product.slug === "kura-kura-darat-russian"
          ? null
          : "kura-kura-darat-russian"
        : entry.product.slug === "kura-kura-air-common-musk"
          ? null
          : "kura-kura-air-common-musk";

    return {
      status: "too_small",
      areaCm2,
      areaM2,
      requiredMinLengthCm,
      requiredMinWidthCm,
      headline: `Lahan terlalu sempit untuk ${entry.shortName} ukuran ${sizeLabel}`,
      summary: `Untuk ${entry.shortName} tahap ${sizeLabel}, ukuran minimal yang disarankan adalah ${requiredMinLengthCm} x ${requiredMinWidthCm} cm agar ruang gerak dan pemisahan zona suhu tetap aman.`,
      growthNote: profile.growthNote,
      sizeRecommendationNote: profile.sizeRecommendationNote,
      suggestedAlternativeSlug,
      enclosure,
      profile,
    };
  }

  if (
    lengthCm >= targetIdealLengthCm &&
    widthCm >= targetIdealWidthCm &&
    areaCm2 >= idealArea
  ) {
    return {
      status: "ideal",
      areaCm2,
      areaM2,
      requiredMinLengthCm,
      requiredMinWidthCm,
      headline: `Ukuran lahan lega dan ideal untuk ${entry.shortName} (${sizeLabel})`,
      summary: `Luas ${lengthCm} x ${widthCm} cm (${areaM2} m²) memberi ruang gerak nyaman untuk menata zona berjemur, area teduh, dan perlengkapan.`,
      growthNote: profile.growthNote,
      sizeRecommendationNote: profile.sizeRecommendationNote,
      suggestedAlternativeSlug: null,
      enclosure,
      profile,
    };
  }

  return {
    status: "compact",
    areaCm2,
    areaM2,
    requiredMinLengthCm,
    requiredMinWidthCm,
    headline: `Cukup untuk ${entry.shortName} (${sizeLabel}) dengan tata letak ringkas`,
    summary: `Luas ${lengthCm} x ${widthCm} cm (${areaM2} m²) memenuhi batas minimal (${requiredMinLengthCm} x ${requiredMinWidthCm} cm). Atur elemen seefisien mungkin agar ruang jelajah tetap terbuka.`,
    growthNote: profile.growthNote,
    sizeRecommendationNote: profile.sizeRecommendationNote,
    suggestedAlternativeSlug: null,
    enclosure,
    profile,
  };
}

export interface RecommendedItem {
  key: string;
  slug: string | null;
  name: string;
  category: "turtle" | "equipment";
  priceRupiah: number;
  quantity: number;
  reason: string;
  essential: boolean;
  availability: "available" | "unavailable";
  imagePath: string | null;
}

interface FallbackEquipmentSpec {
  slug: string;
  name: string;
  priceRupiah: number;
  imagePath: string | null;
}

const FALLBACK_EQUIPMENT: Record<string, FallbackEquipmentSpec> = {
  "lampu-uvb-reptil-fitting-jepit": {
    slug: "lampu-uvb-reptil-fitting-jepit",
    name: "Lampu UVB Reptil & Fitting Jepit",
    priceRupiah: 210000,
    imagePath: "/images/products/equip-uvb-lamp.jpg",
  },
  "lampu-pemanas-area-berjemur": {
    slug: "lampu-pemanas-area-berjemur",
    name: "Lampu Pemanas Area Berjemur",
    priceRupiah: 115000,
    imagePath: "/images/products/equip-heat-lamp.jpg",
  },
  "termometer-probe-digital-akuarium": {
    slug: "termometer-probe-digital-akuarium",
    name: "Termometer Probe Digital Akuarium",
    priceRupiah: 65000,
    imagePath: "/images/products/equip-thermometer.jpg",
  },
  "filter-air-internal-akuarium": {
    slug: "filter-air-internal-akuarium",
    name: "Filter Air Internal Akuarium",
    priceRupiah: 145000,
    imagePath: "/images/products/equip-water-filter.jpg",
  },
  "platform-berjemur-batu-slate": {
    slug: "platform-berjemur-batu-slate",
    name: "Platform Berjemur Batu Slate",
    priceRupiah: 95000,
    imagePath: "/images/products/equip-basking-platform.jpg",
  },
  "pakan-pelet-harian-kura-kura-air": {
    slug: "pakan-pelet-harian-kura-kura-air",
    name: "Pakan Pelet Harian Kura-kura Air",
    priceRupiah: 55000,
    imagePath: "/images/products/equip-pellets.jpg",
  },
};

function resolveEquipment(
  slug: string,
  dbProducts: Product[]
): {
  slug: string;
  name: string;
  priceRupiah: number;
  availability: "available" | "unavailable";
  imagePath: string | null;
} {
  const fromDb = dbProducts.find((item) => item.slug === slug);
  if (fromDb) {
    return {
      slug: fromDb.slug,
      name: fromDb.name,
      priceRupiah: fromDb.price_rupiah,
      availability: fromDb.availability,
      imagePath: fromDb.image_path,
    };
  }
  const fallback = FALLBACK_EQUIPMENT[slug];
  return {
    slug: fallback.slug,
    name: fallback.name,
    priceRupiah: fallback.priceRupiah,
    availability: "available",
    imagePath: fallback.imagePath,
  };
}

export function buildHabitatRecommendations(
  speciesSlug: string,
  rawLengthCm: number,
  rawWidthCm: number,
  dbProducts: Product[],
  sizeTier: TurtleSizeTier = "baby"
): RecommendedItem[] {
  const entry = getSpeciesEntry(speciesSlug);
  const { lengthCm, widthCm } = clampDimensions(rawLengthCm, rawWidthCm);
  const areaM2 = (lengthCm * widthCm) / 10_000;
  const enclosure = recommendIndoorEnclosure(entry, sizeTier, lengthCm, widthCm);

  const dbSpecies = dbProducts.find((item) => item.slug === entry.product.slug);
  const speciesProduct = dbSpecies ?? entry.product;

  const items: RecommendedItem[] = [
    {
      key: speciesProduct.slug,
      slug: speciesProduct.slug,
      name: speciesProduct.name,
      category: "turtle",
      priceRupiah: speciesProduct.price_rupiah,
      quantity: 1,
      reason: `Hewan pilihan (${entry.product.size_note || entry.shortName}).`,
      essential: true,
      availability: speciesProduct.availability,
      imagePath: speciesProduct.image_path,
    },
    {
      key: enclosure.key,
      slug: null,
      name: enclosure.name,
      category: "equipment",
      priceRupiah: enclosure.priceRupiah,
      quantity: 1,
      reason: `${enclosure.dimensionsSpec}. ${enclosure.reason}`,
      essential: true,
      availability: "available",
      imagePath:
        entry.habitat === "land"
          ? "/images/kurakita-land-category.webp"
          : "/images/kurakita-hero.webp",
    },
  ];

  const isLargeEnclosure = lengthCm >= 150 || areaM2 >= 1.2;

  if (entry.habitat === "land") {
    const uvb = resolveEquipment("lampu-uvb-reptil-fitting-jepit", dbProducts);
    const heat = resolveEquipment("lampu-pemanas-area-berjemur", dbProducts);
    const thermo = resolveEquipment("termometer-probe-digital-akuarium", dbProducts);

    items.push(
      {
        key: uvb.slug,
        slug: uvb.slug,
        name: uvb.name,
        category: "equipment",
        priceRupiah: uvb.priceRupiah,
        quantity: isLargeEnclosure ? 2 : 1,
        reason: isLargeEnclosure
          ? "Lahan cukup lebar (>= 150 cm), 2 titik UVB membantu cakupan sinar lebih merata pada kandang indoor."
          : "Sumber sinar UVB harian untuk mendukung metabolisme kalsium kura-kura darat di dalam ruangan.",
        essential: true,
        availability: uvb.availability,
        imagePath: uvb.imagePath,
      },
      {
        key: heat.slug,
        slug: heat.slug,
        name: heat.name,
        category: "equipment",
        priceRupiah: heat.priceRupiah,
        quantity: 1,
        reason: "Membentuk titik hangat di satu sisi kandang sehingga sisi seberangnya tetap sejuk.",
        essential: true,
        availability: heat.availability,
        imagePath: heat.imagePath,
      },
      {
        key: thermo.slug,
        slug: thermo.slug,
        name: thermo.name,
        category: "equipment",
        priceRupiah: thermo.priceRupiah,
        quantity: isLargeEnclosure ? 2 : 1,
        reason: isLargeEnclosure
          ? "Memantau suhu zona hangat dan zona teduh secara terpisah dengan pembacaan angka akurat."
          : "Memantau suhu aktual di titik berjemur tanpa menebak dengan sentuhan tangan.",
        essential: true,
        availability: thermo.availability,
        imagePath: thermo.imagePath,
      }
    );

    const substrateFromDb = dbProducts.find(
      (item) =>
        item.category === "equipment" &&
        /(substrat|coco|alas|husk)/i.test(`${item.name} ${item.slug}`)
    );

    if (substrateFromDb) {
      const packs = Math.max(1, Math.min(6, Math.ceil(areaM2 / 0.45)));
      items.push({
        key: substrateFromDb.slug,
        slug: substrateFromDb.slug,
        name: substrateFromDb.name,
        category: "equipment",
        priceRupiah: substrateFromDb.price_rupiah,
        quantity: packs,
        reason: `Estimasi ${packs} kemasan untuk menutup alas ${lengthCm} x ${widthCm} cm (${areaM2.toFixed(2)} m²) secara merata.`,
        essential: true,
        availability: substrateFromDb.availability,
        imagePath: substrateFromDb.image_path,
      });
    }
  } else {
    const filter = resolveEquipment("filter-air-internal-akuarium", dbProducts);
    const platform = resolveEquipment("platform-berjemur-batu-slate", dbProducts);
    const uvb = resolveEquipment("lampu-uvb-reptil-fitting-jepit", dbProducts);
    const heat = resolveEquipment("lampu-pemanas-area-berjemur", dbProducts);
    const thermo = resolveEquipment("termometer-probe-digital-akuarium", dbProducts);
    const pellets = resolveEquipment("pakan-pelet-harian-kura-kura-air", dbProducts);

    items.push(
      {
        key: filter.slug,
        slug: filter.slug,
        name: filter.name,
        category: "equipment",
        priceRupiah: filter.priceRupiah,
        quantity: lengthCm >= 120 || entry.cautionLevel === "high" ? 2 : 1,
        reason:
          entry.cautionLevel === "high"
            ? "CST/AST menghasilkan limbah pakan karnivora lebih banyak; gunakan filtrasi ganda atau upgrade ke filter canister eksternal."
            : lengthCm >= 120
              ? "Tangki panjang (>= 120 cm) membutuhkan sirkulasi filtrasi ekstra (2 unit internal atau upgrade filter eksternal)."
              : "Menjaga sirkulasi dan kejernihan air harian pada akuarium kura-kura air.",
        essential: true,
        availability: filter.availability,
        imagePath: filter.imagePath,
      },
      {
        key: platform.slug,
        slug: platform.slug,
        name: platform.name,
        category: "equipment",
        priceRupiah: platform.priceRupiah,
        quantity: 1,
        reason:
          entry.cautionLevel === "high"
            ? "Memberi area pijakan landai agar kura-kura tetap mudah naik ke permukaan untuk bernapas atau berjemur sesekali."
            : "Area daratan kering bertanjakan landai supaya kura-kura bisa naik dan mengeringkan tempurung.",
        essential: true,
        availability: platform.availability,
        imagePath: platform.imagePath,
      },
      {
        key: uvb.slug,
        slug: uvb.slug,
        name: uvb.name,
        category: "equipment",
        priceRupiah: uvb.priceRupiah,
        quantity: 1,
        reason: "Dipasang mengarah ke area permukaan/berjemur untuk kebutuhan paparan UVB harian.",
        essential: true,
        availability: uvb.availability,
        imagePath: uvb.imagePath,
      },
      {
        key: heat.slug,
        slug: heat.slug,
        name: heat.name,
        category: "equipment",
        priceRupiah: heat.priceRupiah,
        quantity: 1,
        reason: "Menghangatkan area berjemur di atas air agar kura-kura nyaman mengeringkan badan.",
        essential: true,
        availability: heat.availability,
        imagePath: heat.imagePath,
      },
      {
        key: thermo.slug,
        slug: thermo.slug,
        name: thermo.name,
        category: "equipment",
        priceRupiah: thermo.priceRupiah,
        quantity: 1,
        reason: "Memantau suhu air dan area berjemur agar tetap stabil sepanjang hari.",
        essential: true,
        availability: thermo.availability,
        imagePath: thermo.imagePath,
      },
      {
        key: pellets.slug,
        slug: pellets.slug,
        name: pellets.name,
        category: "equipment",
        priceRupiah: pellets.priceRupiah,
        quantity: 1,
        reason: "Pakan harian praktis untuk kura-kura air, tetap kombinasikan sesuai kebutuhan spesies.",
        essential: false,
        availability: pellets.availability,
        imagePath: pellets.imagePath,
      }
    );

    if (entry.cautionLevel === "high") {
      items.push({
        key: "pinset-pakan-panjang-stainless",
        slug: null,
        name: "Pinset Pakan Panjang Stainless 30 cm (Alat Bantu Aman)",
        category: "equipment",
        priceRupiah: 45000,
        quantity: 1,
        reason:
          "Wajib untuk CST & AST agar jari selalu berada pada jarak aman saat memberi makan (dilarang memberi makan langsung dengan tangan kosong).",
        essential: true,
        availability: "available",
        imagePath: null,
      });
    }
  }

  return items;
}

export type CanvasItemKind =
  | "basking_lamp"
  | "uvb_lamp"
  | "hideout"
  | "food_dish"
  | "soak_dish"
  | "stone_decor"
  | "thermometer"
  | "basking_dock"
  | "water_filter"
  | "driftwood";

export interface CanvasElementSpec {
  kind: CanvasItemKind;
  habitat: HabitatType | "both";
  label: string;
  shortLabel: string;
  defaultWidthCm: number;
  defaultHeightCm: number;
  tone: "warm" | "uv" | "shelter" | "water" | "earth" | "sensor";
  tip: string;
}

export const CANVAS_ELEMENT_LIBRARY: CanvasElementSpec[] = [
  {
    kind: "basking_lamp",
    habitat: "both",
    label: "Titik Berjemur & Lampu Panas",
    shortLabel: "Lampu Panas",
    defaultWidthCm: 24,
    defaultHeightCm: 22,
    tone: "warm",
    tip: "Letakkan di salah satu ujung kandang agar tercipta gradien suhu hangat ke sejuk.",
  },
  {
    kind: "uvb_lamp",
    habitat: "both",
    label: "Area Lampu UVB",
    shortLabel: "Lampu UVB",
    defaultWidthCm: 28,
    defaultHeightCm: 16,
    tone: "uv",
    tip: "Sejajarkan dekat area berjemur supaya kura-kura menerima hangat dan UVB bersamaan.",
  },
  {
    kind: "hideout",
    habitat: "land",
    label: "Rumah Berlindung (Hide)",
    shortLabel: "Tempat Teduh",
    defaultWidthCm: 24,
    defaultHeightCm: 20,
    tone: "shelter",
    tip: "Taruh di sisi seberang lampu pemanas sebagai zona sejuk untuk beristirahat.",
  },
  {
    kind: "food_dish",
    habitat: "land",
    label: "Batu / Wadah Makan",
    shortLabel: "Wadah Makan",
    defaultWidthCm: 16,
    defaultHeightCm: 14,
    tone: "earth",
    tip: "Permukaan datar membantu menjaga pakan tidak tercampur alas substrat.",
  },
  {
    kind: "soak_dish",
    habitat: "land",
    label: "Bak Minum & Rendam Dangkal",
    shortLabel: "Bak Minum",
    defaultWidthCm: 18,
    defaultHeightCm: 16,
    tone: "water",
    tip: "Pilih wadah dangkal yang mudah dinaiki dan diganti airnya setiap hari.",
  },
  {
    kind: "stone_decor",
    habitat: "land",
    label: "Batu / Tanaman Aman",
    shortLabel: "Batu & Dekor",
    defaultWidthCm: 16,
    defaultHeightCm: 14,
    tone: "earth",
    tip: "Memecah garis pandang agar kura-kura lebih aktif menjelajah.",
  },
  {
    kind: "basking_dock",
    habitat: "water",
    label: "Platform Berjemur (Kering)",
    shortLabel: "Platform Kering",
    defaultWidthCm: 26,
    defaultHeightCm: 20,
    tone: "shelter",
    tip: "Pastikan tanjakan mengarah ke ruang renang terbuka agar mudah dinaiki.",
  },
  {
    kind: "water_filter",
    habitat: "water",
    label: "Filter Air Akuarium",
    shortLabel: "Filter Air",
    defaultWidthCm: 14,
    defaultHeightCm: 16,
    tone: "water",
    tip: "Pasang menempel dinding tangki dengan aliran yang tidak mengganggu area berjemur.",
  },
  {
    kind: "driftwood",
    habitat: "water",
    label: "Kayu / Batu Istirahat",
    shortLabel: "Kayu & Batu",
    defaultWidthCm: 22,
    defaultHeightCm: 12,
    tone: "earth",
    tip: "Menjadi pijakan istirahat dekat permukaan air tanpa menyempitkan jalur renang.",
  },
  {
    kind: "thermometer",
    habitat: "both",
    label: "Sensor Termometer",
    shortLabel: "Termometer",
    defaultWidthCm: 12,
    defaultHeightCm: 10,
    tone: "sensor",
    tip: "Pasang ujung probe di zona yang ingin dipantau suhunya secara berkala.",
  },
];

export interface PlacedCanvasItem {
  id: string;
  kind: CanvasItemKind;
  label: string;
  shortLabel: string;
  xCm: number;
  yCm: number;
  widthCm: number;
  heightCm: number;
  tone: CanvasElementSpec["tone"];
}

export function getElementSpec(kind: CanvasItemKind): CanvasElementSpec {
  return (
    CANVAS_ELEMENT_LIBRARY.find((spec) => spec.kind === kind) ?? CANVAS_ELEMENT_LIBRARY[0]
  );
}

export function clampItemToBounds(
  item: PlacedCanvasItem,
  lengthCm: number,
  widthCm: number
): PlacedCanvasItem {
  const safeW = Math.min(item.widthCm, Math.max(10, lengthCm - 4));
  const safeH = Math.min(item.heightCm, Math.max(10, widthCm - 4));
  const maxX = Math.max(0, lengthCm - safeW);
  const maxY = Math.max(0, widthCm - safeH);

  return {
    ...item,
    widthCm: Math.round(safeW),
    heightCm: Math.round(safeH),
    xCm: Math.round(Math.min(maxX, Math.max(0, item.xCm))),
    yCm: Math.round(Math.min(maxY, Math.max(0, item.yCm))),
  };
}

function makeItem(
  id: string,
  kind: CanvasItemKind,
  xCm: number,
  yCm: number,
  lengthCm: number,
  widthCm: number,
  overrideSize?: { w: number; h: number }
): PlacedCanvasItem {
  const spec = getElementSpec(kind);
  return clampItemToBounds(
    {
      id,
      kind,
      label: spec.label,
      shortLabel: spec.shortLabel,
      xCm,
      yCm,
      widthCm: overrideSize?.w ?? spec.defaultWidthCm,
      heightCm: overrideSize?.h ?? spec.defaultHeightCm,
      tone: spec.tone,
    },
    lengthCm,
    widthCm
  );
}

export function createDefaultLayout(
  habitat: HabitatType,
  rawLengthCm: number,
  rawWidthCm: number
): PlacedCanvasItem[] {
  const { lengthCm, widthCm } = clampDimensions(rawLengthCm, rawWidthCm);
  const scaleW = Math.min(1.4, Math.max(0.75, lengthCm / 100));
  const scaleH = Math.min(1.35, Math.max(0.75, widthCm / 60));

  if (habitat === "land") {
    return [
      makeItem("item-basking", "basking_lamp", Math.round(lengthCm * 0.06), Math.round(widthCm * 0.1), lengthCm, widthCm, {
        w: Math.round(24 * scaleW),
        h: Math.round(22 * scaleH),
      }),
      makeItem("item-uvb", "uvb_lamp", Math.round(lengthCm * 0.08), Math.round(widthCm * 0.54), lengthCm, widthCm, {
        w: Math.round(26 * scaleW),
        h: Math.round(15 * scaleH),
      }),
      makeItem("item-food", "food_dish", Math.round(lengthCm * 0.42), Math.round(widthCm * 0.14), lengthCm, widthCm, {
        w: Math.round(16 * scaleW),
        h: Math.round(14 * scaleH),
      }),
      makeItem("item-soak", "soak_dish", Math.round(lengthCm * 0.44), Math.round(widthCm * 0.58), lengthCm, widthCm, {
        w: Math.round(18 * scaleW),
        h: Math.round(16 * scaleH),
      }),
      makeItem("item-hide", "hideout", Math.round(lengthCm * 0.72), Math.round(widthCm * 0.14), lengthCm, widthCm, {
        w: Math.round(24 * scaleW),
        h: Math.round(22 * scaleH),
      }),
      makeItem("item-thermo", "thermometer", Math.round(lengthCm * 0.78), Math.round(widthCm * 0.68), lengthCm, widthCm),
    ];
  }

  return [
    makeItem("item-dock", "basking_dock", Math.round(lengthCm * 0.04), Math.round(widthCm * 0.12), lengthCm, widthCm, {
      w: Math.round(26 * scaleW),
      h: Math.round(24 * scaleH),
    }),
    makeItem("item-uvb", "uvb_lamp", Math.round(lengthCm * 0.05), Math.round(widthCm * 0.64), lengthCm, widthCm, {
      w: Math.round(24 * scaleW),
      h: Math.round(14 * scaleH),
    }),
    makeItem("item-basking", "basking_lamp", Math.round(lengthCm * 0.34), Math.round(widthCm * 0.1), lengthCm, widthCm, {
      w: Math.round(20 * scaleW),
      h: Math.round(16 * scaleH),
    }),
    makeItem("item-wood", "driftwood", Math.round(lengthCm * 0.44), Math.round(widthCm * 0.56), lengthCm, widthCm, {
      w: Math.round(22 * scaleW),
      h: Math.round(12 * scaleH),
    }),
    makeItem("item-filter", "water_filter", Math.round(lengthCm * 0.82), Math.round(widthCm * 0.1), lengthCm, widthCm, {
      w: Math.round(14 * scaleW),
      h: Math.round(18 * scaleH),
    }),
    makeItem("item-thermo", "thermometer", Math.round(lengthCm * 0.82), Math.round(widthCm * 0.68), lengthCm, widthCm),
  ];
}

export function analyzeLayoutTips(
  habitat: HabitatType,
  items: PlacedCanvasItem[],
  lengthCm: number
): string[] {
  const tips: string[] = [];

  if (habitat === "land") {
    const basking = items.find((item) => item.kind === "basking_lamp");
    const hide = items.find((item) => item.kind === "hideout");
    if (basking && hide) {
      const baskingCenter = basking.xCm + basking.widthCm / 2;
      const hideCenter = hide.xCm + hide.widthCm / 2;
      if (Math.abs(baskingCenter - hideCenter) < lengthCm * 0.35) {
        tips.push(
          "Geser Tempat Teduh lebih jauh ke sisi seberang Lampu Panas agar kura-kura punya pilihan zona hangat dan zona sejuk."
        );
      } else {
        tips.push(
          "Pemisahan Lampu Panas dan Tempat Teduh sudah bagus untuk membentuk gradien suhu kandang."
        );
      }
    }
    if (!items.some((item) => item.kind === "soak_dish")) {
      tips.push("Tambahkan Bak Minum dangkal di zona agak teduh agar kura-kura mudah terhidrasi.");
    }
  } else {
    const dock = items.find((item) => item.kind === "basking_dock");
    const filter = items.find((item) => item.kind === "water_filter");
    if (dock && filter) {
      const dockCenter = dock.xCm + dock.widthCm / 2;
      const filterCenter = filter.xCm + filter.widthCm / 2;
      if (Math.abs(dockCenter - filterCenter) < lengthCm * 0.35) {
        tips.push(
          "Tempatkan Filter Air di sisi seberang Platform Kering agar sirkulasi air merata dan cipratan tidak membasahi area berjemur."
        );
      } else {
        tips.push(
          "Posisi Platform Kering dan Filter Air sudah berseberangan sehingga jalur renang tengah tetap lega."
        );
      }
    }
  }

  return tips;
}

export function buildPlannerWhatsAppAction(params: {
  phoneNumber: string;
  speciesName: string;
  sizeTierLabel: string;
  lengthCm: number;
  widthCm: number;
  enclosureName: string;
  selectedItems: RecommendedItem[];
  canvasItems: PlacedCanvasItem[];
  plannerUrl: string;
}): WhatsAppActionState {
  const {
    phoneNumber,
    speciesName,
    sizeTierLabel,
    lengthCm,
    widthCm,
    enclosureName,
    selectedItems,
    canvasItems,
    plannerUrl,
  } = params;

  const normalizedPhone = phoneNumber.trim();
  if (!normalizedPhone) {
    return {
      enabled: false,
      reason: "Nomor WhatsApp toko belum tersedia saat ini.",
    };
  }

  if (!isValidWhatsAppNumber(normalizedPhone)) {
    return {
      enabled: false,
      reason: "Format nomor WhatsApp toko belum valid.",
    };
  }

  const areaM2 = ((lengthCm * widthCm) / 10_000).toFixed(2);
  const total = selectedItems.reduce(
    (sum, item) => sum + item.priceRupiah * item.quantity,
    0
  );

  const itemLines =
    selectedItems.length > 0
      ? selectedItems.map(
          (item) =>
            `- ${item.name} (${item.quantity}x) = ${formatRupiah(item.priceRupiah * item.quantity)}`
        )
      : ["- Belum ada produk yang dicentang, ingin konsultasi dahulu"];

  const layoutSummary = canvasItems
    .map((item) => `${item.shortLabel} (${item.xCm},${item.yCm} cm)`)
    .join(", ");

  const message = [
    "Halo KuraKita, saya baru merancang kandang di web dan ingin konsultasi / memesan:",
    `Jenis kura-kura: ${speciesName} (ukuran ${sizeTierLabel})`,
    `Ukuran lahan: ${lengthCm} x ${widthCm} cm (${areaM2} m²)`,
    `Rekomendasi kandang/akuarium: ${enclosureName}`,
    "Kebutuhan yang dipilih:",
    ...itemLines,
    `Estimasi total: ${formatRupiah(total)}`,
    layoutSummary ? `Tata letak denah: ${layoutSummary}` : "",
    `Tautan perancang: ${plannerUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    enabled: true,
    href: `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`,
    message,
  };
}
