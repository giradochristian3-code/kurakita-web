import { Pool } from "pg";
import { loadLocalEnv } from "./env-loader";

interface SeedProduct {
  slug: string;
  name: string;
  category: "turtle" | "equipment";
  price_rupiah: number;
  description: string;
  image_path: string | null;
  availability: "available" | "unavailable";
  species_name: string | null;
  scientific_name: string | null;
  size_note: string | null;
  origin_note: string | null;
  function_text: string | null;
  usage_text: string | null;
  compatibility_note: string | null;
  guide_key: string | null;
  is_demo: boolean;
}

const INITIAL_PRODUCTS: SeedProduct[] = [
  {
    slug: "kura-kura-air-muda-mini",
    name: "Kura-kura Air Muda (Ukuran Mini)",
    category: "turtle",
    price_rupiah: 120000,
    description:
      "Kura-kura air aktif untuk akuarium dengan area renang bersih dan bidang berjemur kering. Tanyakan detail jenis, pakan harian, dan kesiapan kandang melalui WhatsApp sebelum memelihara.",
    image_path: "/images/products/turtle-aquatic-a.jpg",
    availability: "available",
    species_name: null,
    scientific_name: null,
    size_note: "Panjang tempurung sekitar 4 hingga 6 cm",
    origin_note: "Tersedia untuk pengambilan atau konsultasi langsung",
    function_text: null,
    usage_text: null,
    compatibility_note: null,
    guide_key: "kenali-jenis",
    is_demo: false,
  },
  {
    slug: "kura-kura-air-remaja",
    name: "Kura-kura Air Remaja",
    category: "turtle",
    price_rupiah: 185000,
    description:
      "Kura-kura air ukuran remaja dengan kebutuhan ruang renang lebih lega dan filtrasi stabil. Saat ini stok sedang habis.",
    image_path: "/images/products/turtle-aquatic-b.jpg",
    availability: "unavailable",
    species_name: null,
    scientific_name: null,
    size_note: "Panjang tempurung sekitar 9 hingga 12 cm",
    origin_note: "Stok baru diinformasikan melalui WhatsApp",
    function_text: null,
    usage_text: null,
    compatibility_note: null,
    guide_key: "habitat",
    is_demo: false,
  },
  {
    slug: "filter-air-internal-akuarium",
    name: "Filter Air Internal Akuarium",
    category: "equipment",
    price_rupiah: 145000,
    description:
      "Unit filter internal berdesain ringkas untuk menjaga kejernihan dan sirkulasi air pada tangki kura-kura air sehari-hari.",
    image_path: "/images/products/equip-water-filter.jpg",
    availability: "available",
    species_name: null,
    scientific_name: null,
    size_note: null,
    origin_note: null,
    function_text:
      "Membantu menyaring kotoran padat dan menjaga sirkulasi air pada habitat kura-kura air; tetap memerlukan perawatan dan pergantian air berkala.",
    usage_text:
      "Pasang unit filter sesuai batas ketinggian air pada manual produsen, arahkan keluaran agar aliran tidak mengganggu hewan, dan bilas media filter secara berkala.",
    compatibility_note:
      "Untuk habitat kura-kura air. Cocokkan volume tangki, daya listrik, dan keamanan celah hisap dengan manual produk.",
    guide_key: "kebersihan",
    is_demo: false,
  },
  {
    slug: "platform-berjemur-batu-slate",
    name: "Platform Berjemur Batu Slate",
    category: "equipment",
    price_rupiah: 95000,
    description:
      "Bidang berjemur bertekstur batu dengan tanjakan landai agar kura-kura air mudah naik dan mengeringkan tempurung di atas permukaan air.",
    image_path: "/images/products/equip-basking-platform.jpg",
    availability: "available",
    species_name: null,
    scientific_name: null,
    size_note: null,
    origin_note: null,
    function_text:
      "Menyediakan area kering yang stabil di dalam akuarium sehingga kura-kura air dapat berjemur dan mengeringkan tubuh sepenuhnya.",
    usage_text:
      "Pasang dudukan pada dinding kaca tangki yang bersih sesuai petunjuk produk, lalu pastikan kemiringan tanjakan mudah dijangkau dari dalam air.",
    compatibility_note:
      "Untuk kura-kura air yang memerlukan area berjemur. Sesuaikan daya topang dan luas permukaan dengan ukuran hewan.",
    guide_key: "habitat",
    is_demo: false,
  },
  {
    slug: "lampu-uvb-reptil-fitting-jepit",
    name: "Lampu UVB Reptil & Fitting Jepit",
    category: "equipment",
    price_rupiah: 210000,
    description:
      "Set rumah lampu jepit matte beserta bohlam UVB untuk mendukung pencahayaan harian pada area berjemur kura-kura di dalam ruangan.",
    image_path: "/images/products/equip-uvb-lamp.jpg",
    availability: "available",
    species_name: null,
    scientific_name: null,
    size_note: null,
    origin_note: null,
    function_text:
      "Menyediakan paparan sinar UVB pada konfigurasi kandang yang memerlukannya sesuai kebutuhan spesies.",
    usage_text:
      "Jepitkan fitting secara kokoh di tepi tangki sesuai jarak penyinaran, arah pemasangan, dan durasi harian pada panduan spesies serta manual produsen.",
    compatibility_note:
      "Kesesuaian tingkat output UVB dan jadwal penggantian bohlam mengikuti spesies serta spesifikasi kemasan resmi produsen.",
    guide_key: "cahaya-suhu",
    is_demo: false,
  },
  {
    slug: "lampu-pemanas-area-berjemur",
    name: "Lampu Pemanas Area Berjemur",
    category: "equipment",
    price_rupiah: 115000,
    description:
      "Rumah lampu soket keramik dan bohlam pemanas untuk membantu membentuk titik hangat di area berjemur. Lampu pemanas tidak menggantikan lampu UVB kecuali tertera pada spesifikasi produsen.",
    image_path: "/images/products/equip-heat-lamp.jpg",
    availability: "available",
    species_name: null,
    scientific_name: null,
    size_note: null,
    origin_note: null,
    function_text:
      "Membantu menciptakan area hangat pada gradien suhu kandang kura-kura.",
    usage_text:
      "Pasang di luar jangkauan sentuh hewan dan cipratan air, lalu pantau suhu aktual di titik berjemur menggunakan termometer.",
    compatibility_note:
      "Gunakan bersama soket keramik tahan panas, termometer, dan pengontrol suhu yang sesuai batas daya pada manual produk.",
    guide_key: "cahaya-suhu",
    is_demo: false,
  },
  {
    slug: "termometer-probe-digital-akuarium",
    name: "Termometer Probe Digital Akuarium",
    category: "equipment",
    price_rupiah: 65000,
    description:
      "Termometer digital ringkas berkabel sensor tipis untuk memantau suhu air maupun area berjemur dengan pembacaan cepat.",
    image_path: "/images/products/equip-thermometer.jpg",
    availability: "available",
    species_name: null,
    scientific_name: null,
    size_note: null,
    origin_note: null,
    function_text:
      "Mengukur suhu aktual pada titik air atau udara yang dipantau agar pengelola kandang tidak menebak suhu dengan sentuhan tangan.",
    usage_text:
      "Tempatkan ujung sensor di zona yang ingin dipantau dan letakkan unit layar di luar area basah sesuai petunjuk alat.",
    compatibility_note:
      "Cocok untuk habitat air maupun darat selama rentang suhu dan ketahanan air probe sesuai manual produk.",
    guide_key: "cahaya-suhu",
    is_demo: false,
  },
  {
    slug: "pakan-pelet-harian-kura-kura-air",
    name: "Pakan Pelet Harian Kura-kura Air",
    category: "equipment",
    price_rupiah: 55000,
    description:
      "Pakan pelet harian terformulasi untuk kura-kura air. Periksa kesesuaian usia dan jenis kura-kura pada label kemasan sebelum pemberian rutin.",
    image_path: "/images/products/equip-pellets.jpg",
    availability: "available",
    species_name: null,
    scientific_name: null,
    size_note: null,
    origin_note: null,
    function_text:
      "Menyediakan asupan harian sesuai formulasi nutrisi yang tercantum pada kemasan produk.",
    usage_text:
      "Berikan sesuai takaran label dan tahap usia kura-kura, lalu bersihkan sisa pakan yang tidak dimakan agar air tetap bersih.",
    compatibility_note:
      "Satu jenis pakan tidak berlaku untuk semua spesies. Periksa target spesies, rentang usia, dan cara penyimpanan pada label produsen.",
    guide_key: "pakan",
    is_demo: false,
  },
];

async function runSeed() {
  loadLocalEnv();

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.error("DATABASE_URL belum diisi. Salin .env.example ke .env.local lalu isi DATABASE_URL.");
    process.exit(1);
  }

  const pool = new Pool({ connectionString: databaseUrl });
  let inserted = 0;
  let skipped = 0;

  try {
    for (const item of INITIAL_PRODUCTS) {
      // ON CONFLICT DO NOTHING preserves user-added or edited products.
      const res = await pool.query(
        `INSERT INTO products (
          slug, name, category, price_rupiah, description, image_path,
          availability, species_name, scientific_name, size_note, origin_note,
          function_text, usage_text, compatibility_note, guide_key, is_demo
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, $11,
          $12, $13, $14, $15, $16
        )
        ON CONFLICT (slug) DO NOTHING`,
        [
          item.slug,
          item.name,
          item.category,
          item.price_rupiah,
          item.description,
          item.image_path,
          item.availability,
          item.species_name,
          item.scientific_name,
          item.size_note,
          item.origin_note,
          item.function_text,
          item.usage_text,
          item.compatibility_note,
          item.guide_key,
          item.is_demo,
        ]
      );
      if (res.rowCount && res.rowCount > 0) {
        inserted += 1;
      } else {
        skipped += 1;
      }
    }
    console.log(
      `Seed selesai: ${inserted} produk ditambahkan, ${skipped} sudah ada dan tidak ditimpa.`
    );
  } finally {
    await pool.end();
  }
}

runSeed().catch((error) => {
  console.error("Seed gagal:", error instanceof Error ? error.message : error);
  process.exit(1);
});
