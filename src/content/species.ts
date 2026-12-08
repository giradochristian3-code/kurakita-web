import type { Product } from "@/lib/types";

export type CautionLevel = "none" | "size" | "high";

export interface SpeciesCatalogEntry {
  habitat: "land" | "water";
  shortName: string;
  dietSummary: string;
  enclosureSummary: string;
  adultSizeNote: string;
  cautionLevel: CautionLevel;
  cautionBadge?: string;
  careWarning?: string;
  photoCredit: string;
  product: Product;
}

const TIMESTAMP = "2026-12-08T00:00:00.000Z";

export const SPECIES_CATALOG: SpeciesCatalogEntry[] = [
  {
    habitat: "land",
    shortName: "Sulcata",
    dietSummary:
      "Herbivora berserat tinggi (rumput kering, daun hijau gelap rendah oksalat, kaktus opuntia)",
    enclosureSummary:
      "Kandang darat kering luas, lampu UVB, area berjemur hangat, wadah minum dangkal, dan tempat berlindung",
    adultSizeNote:
      "Tumbuh sangat besar saat dewasa (bisa melampaui 60 cm), perlu rencana ruang luar ruangan jangka panjang",
    cautionLevel: "size",
    cautionBadge: "Tumbuh sangat besar",
    careWarning:
      "Sulcata tumbuh cepat dengan tenaga dorong kuat saat dewasa. Kandang meja indoor hanya untuk tahap baby hingga juvenile; siapkan rencana lahan outdoor yang kokoh dan luas untuk jangka panjang.",
    photoCredit: "Foto katalog KuraKita",
    product: {
      id: "species-sulcata",
      slug: "kura-kura-darat-sulcata",
      name: "Kura-kura Darat Sulcata",
      category: "turtle",
      price_rupiah: 1150000,
      description:
        "Kura-kura darat aktif asal kawasan kering Afrika dengan corak tempurung kuning pasir dan kaki depan bersisik tebal. Cocok bagi pemelihara yang siap menyediakan pakan berserat tinggi, pencahayaan UVB rutin, serta kandang kering yang luas seiring pertumbuhannya.",
      image_path: "/images/products/tortoise-sulcata.jpg",
      availability: "available",
      species_name: "African Spurred Tortoise (Sulcata)",
      scientific_name: "Centrochelys sulcata",
      size_note: "Baby 5 hingga 6 cm",
      origin_note: "Hasil penangkaran (CB), tanyakan stok individu lewat WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "habitat",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "land",
    shortName: "Pardalis (Leopard)",
    dietSummary:
      "Herbivora berserat (rumput kering/segar, dedaunan hijau gelap, pelet khusus kura-kura darat)",
    enclosureSummary:
      "Kandang kering hangat dengan sirkulasi udara baik, lampu UVB, area berjemur hangat, dan tempat berlindung",
    adultSizeNote: "Ukuran dewasa sedang hingga besar (sekitar 30 hingga 45 cm)",
    cautionLevel: "size",
    cautionBadge: "Tumbuh besar",
    careWarning:
      "Pardalis membutuhkan lingkungan kering hangat dengan kelembapan terkontrol agar pernapasan tetap terjaga. Siapkan perluasan kandang saat ukuran mendekati dewasa.",
    photoCredit: "Berthold Werner (Wikimedia Commons, CC BY-SA 3.0)",
    product: {
      id: "species-pardalis",
      slug: "kura-kura-darat-pardalis",
      name: "Kura-kura Darat Pardalis",
      category: "turtle",
      price_rupiah: 1450000,
      description:
        "Kura-kura darat bercorak bintik hitam-krem khas menyerupai macan tutul dengan kubah tempurung tinggi. Berkarakter tenang dan menyukai lingkungan kering hangat dengan pakan rumput serta sayuran hijau berserat.",
      image_path: "/images/products/tortoise-pardalis.jpg",
      availability: "available",
      species_name: "Leopard Tortoise (Pardalis)",
      scientific_name: "Stigmochelys pardalis",
      size_note: "Baby 5 hingga 7 cm",
      origin_note: "Hasil penangkaran (CB), tanyakan foto individu tersedia via WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "cahaya-suhu",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "land",
    shortName: "Red-foot (Cherryhead)",
    dietSummary:
      "Omnivora dominan daun hijau, sedikit buah-buahan aman, serta sumber protein ringan berkala",
    enclosureSummary:
      "Kandang darat berkelembapan sedang hingga lembap, alas penahan lembap, area teduh, dan lampu UVB",
    adultSizeNote: "Ukuran dewasa sedang (sekitar 25 hingga 35 cm)",
    cautionLevel: "none",
    photoCredit: "Foto katalog KuraKita",
    product: {
      id: "species-redfoot",
      slug: "kura-kura-darat-redfoot",
      name: "Kura-kura Darat Red-foot Cherryhead",
      category: "turtle",
      price_rupiah: 1650000,
      description:
        "Kura-kura darat hutan tropis dengan aksen sisik merah-jingga mencolok pada kepala dan kaki. Lebih menyukai kelembapan sedang serta area teduh dibanding kura-kura gurun, dengan pilihan pakan sayur dan buah yang lebih beragam.",
      image_path: "/images/products/tortoise-redfoot.jpg",
      availability: "available",
      species_name: "Red-footed Tortoise (Cherryhead)",
      scientific_name: "Chelonoidis carbonarius",
      size_note: "Baby 6 hingga 7 cm",
      origin_note: "Hasil penangkaran (CB), tanyakan stok aktif lewat WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "pakan",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "land",
    shortName: "Russian (Horsfield)",
    dietSummary:
      "Herbivora daun berserat rendah gula (sawi, daun dandelion, fumak, hindari buah berlebihan)",
    enclosureSummary:
      "Kandang kering berdinding kokoh dengan alas cukup dalam untuk menggali, lampu UVB, dan titik hangat",
    adultSizeNote: "Ukuran dewasa ringkas (sekitar 15 hingga 20 cm), ramah ruang rumah",
    cautionLevel: "none",
    photoCredit: "Yuriy75 (Wikimedia Commons, CC BY-SA 3.0)",
    product: {
      id: "species-russian",
      slug: "kura-kura-darat-russian",
      name: "Kura-kura Darat Russian",
      category: "turtle",
      price_rupiah: 1250000,
      description:
        "Kura-kura darat berukuran dewasa ringkas dengan tempurung membulat warna zaitun-cokelat dan karakter aktif suka memanjat serta menggali. Pilihan tepat bagi pemelihara yang menginginkan kura-kura darat tangguh dengan kebutuhan ruang lebih hemat.",
      image_path: "/images/products/tortoise-russian.jpg",
      availability: "available",
      species_name: "Russian / Horsfield's Tortoise",
      scientific_name: "Testudo horsfieldii",
      size_note: "Juvenile 7 hingga 9 cm",
      origin_note: "Hasil penangkaran (CB), konfirmasi stok melalui WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "habitat",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "land",
    shortName: "Hermann's",
    dietSummary:
      "Herbivora dedaunan hijau liar dan sayuran berserat rendah gula, suplementasi kalsium berkala",
    enclosureSummary:
      "Kandang meja kayu indoor berventilasi baik, alas tanah-pasir kering, lampu UVB, dan titik hangat",
    adultSizeNote: "Ukuran dewasa ringkas (sekitar 15 hingga 20 cm), ideal untuk kandang meja indoor",
    cautionLevel: "none",
    photoCredit: "NorbertNagel (Wikimedia Commons, CC BY-SA 4.0)",
    product: {
      id: "species-hermann",
      slug: "kura-kura-darat-hermann",
      name: "Kura-kura Darat Hermann's",
      category: "turtle",
      price_rupiah: 1850000,
      description:
        "Kura-kura darat Mediterania dengan corak kuning-hitam kontras dan ukuran dewasa yang tetap ringkas. Aktif di pagi hari, mudah beradaptasi pada kandang meja indoor yang mendapat pencahayaan UVB dan gradien suhu yang jelas.",
      image_path: "/images/products/tortoise-hermann.jpg",
      availability: "available",
      species_name: "Hermann's Tortoise",
      scientific_name: "Testudo hermanni",
      size_note: "Baby 6 hingga 7 cm",
      origin_note: "Hasil penangkaran (CB), tanyakan ketersediaan individu via WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "habitat",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "land",
    shortName: "Aldabra",
    dietSummary:
      "Herbivora porsi besar: rumput segar/kering, dedaunan berserat tinggi, daun kembang sepatu, dan kaktus opuntia",
    enclosureSummary:
      "Kandang indoor hanya untuk tahap baby; saat remaja hingga dewasa wajib halaman outdoor luas berpagar sangat kokoh dengan area teduh dan kolam rendam dangkal",
    adultSizeNote:
      "Raksasa: dapat melampaui 90 hingga 120 cm dengan bobot lebih dari 100 kg dan usia sangat panjang",
    cautionLevel: "size",
    cautionBadge: "Raksasa: perlu lahan luas",
    careWarning:
      "Aldabra adalah salah satu kura-kura darat terbesar di dunia dengan usia puluhan hingga lebih dari seratus tahun. Tidak cocok untuk kandang indoor permanen; hanya direkomendasikan bila Anda siap menyiapkan halaman outdoor luas, pagar sangat kokoh, dan pasokan pakan serat dalam jumlah besar.",
    photoCredit: "NorbertNagel (Wikimedia Commons, CC BY-SA 4.0)",
    product: {
      id: "species-aldabra",
      slug: "kura-kura-darat-aldabra",
      name: "Kura-kura Darat Aldabra",
      category: "turtle",
      price_rupiah: 18500000,
      description:
        "Kura-kura darat raksasa berkubah gelap berkilau dengan karakter tenang dan daya tahan tubuh kuat. Diperuntukkan bagi penghobi serius yang memahami komitmen ukuran dewasa raksasa, kebutuhan pakan berserat banyak, serta ruang halaman luas.",
      image_path: "/images/products/tortoise-aldabra.jpg",
      availability: "available",
      species_name: "Aldabra Giant Tortoise",
      scientific_name: "Aldabrachelys gigantea",
      size_note: "Baby 8 hingga 10 cm",
      origin_note: "Hasil penangkaran bersertifikat, wajib konsultasi kesiapan lahan via WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "kenali-jenis",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "water",
    shortName: "Brazil (Red-eared Slider)",
    dietSummary:
      "Omnivora: pelet kura-kura air, sayuran air/hijau, dan pakan protein hewani secukupnya sesuai usia",
    enclosureSummary:
      "Akuarium air bersih dengan filter, platform berjemur kering penuh, lampu UVB, serta lampu pemanas",
    adultSizeNote: "Ukuran dewasa sedang (sekitar 20 hingga 28 cm), perenang aktif",
    cautionLevel: "none",
    photoCredit: "Foto katalog KuraKita",
    product: {
      id: "species-brazil",
      slug: "kura-kura-air-brazil",
      name: "Kura-kura Air Brazil (Red-eared Slider)",
      category: "turtle",
      price_rupiah: 65000,
      description:
        "Kura-kura air populer bercorak garis merah di sisi kepala yang sangat aktif berenang dan gemar berjemur. Mudah dikenali dan responsif saat diberi makan, membutuhkan filtrasi air baik serta area berjemur kering di atas permukaan air.",
      image_path: "/images/products/turtle-aquatic-a.jpg",
      availability: "available",
      species_name: "Red-eared Slider (Kura-kura Brazil)",
      scientific_name: "Trachemys scripta elegans",
      size_note: "Baby 5 hingga 7 cm",
      origin_note: "Hasil penangkaran (CB), tanyakan stok lewat WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "kenali-jenis",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "water",
    shortName: "Ambon (Batok)",
    dietSummary:
      "Omnivora cenderung herbivora: pelet air, sayuran hijau, tanaman air, dan sesekali buah aman",
    enclosureSummary:
      "Habitat semi-akuatik dengan air dangkal hingga sedang, daratan landai luas, filter, serta lampu UVB",
    adultSizeNote: "Ukuran dewasa sedang (sekitar 18 hingga 20 cm), berkarakter tenang",
    cautionLevel: "none",
    photoCredit: "Wilfried Berns (Wikimedia Commons, CC BY-SA 2.0)",
    product: {
      id: "species-ambon",
      slug: "kura-kura-air-ambon",
      name: "Kura-kura Air Ambon",
      category: "turtle",
      price_rupiah: 145000,
      description:
        "Kura-kura batok semi-akuatik khas Nusantara dengan tempurung gelap membulat dan garis kuning cerah di sisi kepala. Menghabiskan waktu seimbang di air tenang dan area daratan lembap, cocok dengan penataan paludarium atau akuarium berdaratan luas.",
      image_path: "/images/products/turtle-ambon.jpg",
      availability: "available",
      species_name: "Southeast Asian Box Turtle (Kura-kura Ambon)",
      scientific_name: "Cuora amboinensis",
      size_note: "Juvenile 8 hingga 10 cm",
      origin_note: "Konfirmasi asal dan ketersediaan stok melalui WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "habitat",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "water",
    shortName: "Common Musk",
    dietSummary:
      "Dominan karnivora/omnivora: pelet tenggelam kura-kura air, udang kering, cacing, dan ikan kecil",
    enclosureSummary:
      "Akuarium indoor dengan banyak pijakan batu/kayu mendekati permukaan air, filter tenang, dan lampu UVB",
    adultSizeNote: "Ukuran dewasa kecil dan ringkas (sekitar 8 hingga 13 cm)",
    cautionLevel: "none",
    photoCredit: "Ontley (Wikimedia Commons, CC BY-SA 3.0)",
    product: {
      id: "species-musk",
      slug: "kura-kura-air-common-musk",
      name: "Kura-kura Air Common Musk",
      category: "turtle",
      price_rupiah: 385000,
      description:
        "Kura-kura air berukuran dewasa kecil yang lebih sering berjalan di dasar akuarium daripada berenang di perairan terbuka. Sangat diminati untuk akuarium indoor karena tidak tumbuh terlalu besar dan tampil alami dengan dekorasi kayu serta batu sungai.",
      image_path: "/images/products/turtle-musk.jpg",
      availability: "available",
      species_name: "Common Musk Turtle (Stinkpot)",
      scientific_name: "Sternotherus odoratus",
      size_note: "Baby 4 hingga 6 cm",
      origin_note: "Hasil penangkaran (CB), tanyakan stok via WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "habitat",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "water",
    shortName: "Mississippi Map",
    dietSummary:
      "Omnivora: pelet kura-kura air berkualitas, udang kering, sayuran hijau, dan tanaman air",
    enclosureSummary:
      "Akuarium dengan filtrasi kuat agar air jernih, area berjemur kering, lampu UVB, serta lampu pemanas",
    adultSizeNote:
      "Jantan ringkas (10 hingga 15 cm), betina lebih besar (15 hingga 25 cm)",
    cautionLevel: "none",
    photoCredit: "Don F Becker (Wikimedia Commons, CC0)",
    product: {
      id: "species-map",
      slug: "kura-kura-air-mississippi-map",
      name: "Kura-kura Air Mississippi Map",
      category: "turtle",
      price_rupiah: 320000,
      description:
        "Kura-kura air bercorak garis menyerupai kontur peta dengan punggung bergerigi halus yang khas. Perenang lincah yang menyukai air sangat bersih dan area berjemur hangat, cocok untuk tampilan akuarium jernih berfiltrasi baik.",
      image_path: "/images/products/turtle-map.jpg",
      availability: "available",
      species_name: "Mississippi Map Turtle",
      scientific_name: "Graptemys pseudogeographica kohnii",
      size_note: "Baby 5 hingga 7 cm",
      origin_note: "Hasil penangkaran (CB), cek stok terbaru lewat WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "kebersihan",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "water",
    shortName: "CST (Common Snapping)",
    dietSummary:
      "Omnivora predator: ikan pakan bersih, udang, pelet karnivora ukuran besar, serta sedikit sayuran air",
    enclosureSummary:
      "Akuarium kaca tebal (>= 10 mm) atau bak kolam indoor heavy-duty bertutup pengaman dengan filtrasi kuat",
    adultSizeNote:
      "Besar dan berat saat dewasa (tempurung 25 hingga 45 cm), agresif saat merasa terganggu",
    cautionLevel: "high",
    cautionBadge: "Hati-hati: gigitan kuat",
    careWarning:
      "PERINGATAN PEMELIHARAAN KHUSUS (Bukan untuk pemula): CST memiliki rahang sangat kuat dan leher panjang yang dapat menyambar ke sisi samping maupun belakang tempurung. Jauhkan dari jangkauan anak-anak, dilarang memberi makan langsung dengan tangan kosong (gunakan pinset panjang), gunakan wadah/alat bantu saat memindahkan untuk pembersihan, dan pastikan mematuhi regulasi satwa setempat.",
    photoCredit: "D. Gordon E. Robertson (Wikimedia Commons, CC BY-SA 3.0)",
    product: {
      id: "species-cst",
      slug: "kura-kura-air-cst",
      name: "Kura-kura Air CST (Common Snapping Turtle)",
      category: "turtle",
      price_rupiah: 350000,
      description:
        "Kura-kura air predator bertempurung kokoh dengan ekor panjang bergerigi dan insting berburu kuat. Hanya diperuntukkan bagi penghobi berpengalaman yang memahami prosedur penanganan aman serta siap menyediakan akuarium atau kolam berfiltrasi besar saat tumbuh dewasa.",
      image_path: "/images/products/turtle-cst.jpg",
      availability: "available",
      species_name: "Common Snapping Turtle (CST)",
      scientific_name: "Chelydra serpentina",
      size_note: "Baby 6 hingga 8 cm",
      origin_note: "Hasil penangkaran (CB), khusus penghobi berpengalaman",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "kenali-jenis",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
  {
    habitat: "water",
    shortName: "AST (Alligator Snapping)",
    dietSummary:
      "Karnivora penyergap: potongan ikan tawar bersih, udang, dan pelet karnivora kura-kura air",
    enclosureSummary:
      "Akuarium heavy-duty kaca tebal (>= 12 mm) untuk baby-juvenile, lalu kolam/bak fiber kokoh sangat luas dengan filtrasi kapasitas tinggi saat dewasa",
    adultSizeNote:
      "Sangat besar saat dewasa (dapat melampaui 50 hingga 70 cm), penyergap dasar air dengan gigitan sangat kuat",
    cautionLevel: "high",
    cautionBadge: "Risiko tinggi: khusus pro",
    careWarning:
      "PERINGATAN KEAMANAN TINGGI (Khusus penghobi berpengalaman): AST adalah salah satu kura-kura air tawar terbesar dengan kekuatan gigitan ekstrem yang berisiko menyebabkan cedera serius. Wajib gunakan pinset panjang saat memberi makan, jangan pernah memasukkan tangan ke dalam air tanpa pemisah aman, pasang tutup akuarium terkunci agar jauh dari anak-anak, dan periksa aturan kepemilikan satwa setempat sebelum membeli.",
    photoCredit: "Peter Paplanus (Wikimedia Commons, CC BY 2.0)",
    product: {
      id: "species-ast",
      slug: "kura-kura-air-ast",
      name: "Kura-kura Air AST (Alligator Snapping Turtle)",
      category: "turtle",
      price_rupiah: 1750000,
      description:
        "Kura-kura air penyergap bertempurung tiga punggungan runcing khas prasejarah yang lebih sering berdiam di dasar air. Diperuntukkan khusus bagi penghobi berpengalaman yang siap menjaga protokol keamanan penanganan serta menyediakan tangki atau kolam heavy-duty berukuran besar.",
      image_path: "/images/products/turtle-ast.jpg",
      availability: "available",
      species_name: "Alligator Snapping Turtle (AST)",
      scientific_name: "Macrochelys temminckii",
      size_note: "Baby 6 hingga 8 cm",
      origin_note: "Hasil penangkaran (CB), wajib konsultasi kesiapan tangki & keamanan via WhatsApp",
      function_text: null,
      usage_text: null,
      compatibility_note: null,
      guide_key: "kenali-jenis",
      is_demo: false,
      created_at: TIMESTAMP,
      updated_at: TIMESTAMP,
    },
  },
];

export function getSpeciesBySlug(slug: string): SpeciesCatalogEntry | undefined {
  return SPECIES_CATALOG.find((entry) => entry.product.slug === slug);
}

export function mergeSpeciesWithDb(dbProducts: Product[]): SpeciesCatalogEntry[] {
  const bySlug = new Map(dbProducts.map((item) => [item.slug, item]));
  return SPECIES_CATALOG.map((entry) => {
    const dbMatch = bySlug.get(entry.product.slug);
    return dbMatch ? { ...entry, product: dbMatch } : entry;
  });
}
