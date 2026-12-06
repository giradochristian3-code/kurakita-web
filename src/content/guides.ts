export interface GuideSource {
  title: string;
  url: string;
}

export interface GuideSection {
  key: string;
  title: string;
  scope: string;
  summary: string;
  paragraphs: string[];
  sources: GuideSource[];
  reviewedAt: string;
}

export interface EquipmentGuideItem {
  name: string;
  summary: string;
  verifyPoints: string;
}

export const CARE_DISCLAIMER =
  "Kebutuhan perawatan berbeda menurut spesies dan tahap hidup. Untuk masalah kesehatan, hubungi dokter hewan yang menangani reptil.";

export const GUIDE_REVIEWED_AT = "6 Desember 2026";

const SOURCES = {
  merckHome: {
    title: "Merck Veterinary Manual: Providing a Home for a Reptile",
    url: "https://www.merckvetmanual.com/all-other-pets/reptiles/providing-a-home-for-a-reptile",
  },
  vcaHousing: {
    title: "VCA Animal Hospitals: Housing Aquatic Turtles",
    url: "https://vcahospitals.com/know-your-pet/turtles-aquatic-housing",
  },
  vcaFeeding: {
    title: "VCA Animal Hospitals: Feeding Aquatic Turtles",
    url: "https://vcahospitals.com/know-your-pet/turtles-aquatic-feeding",
  },
  cdcReptiles: {
    title: "CDC: Reptiles and Amphibians",
    url: "https://www.cdc.gov/healthy-pets/about/reptiles-and-amphibians.html",
  },
} as const;

export const GUIDE_SECTIONS: GuideSection[] = [
  {
    key: "kenali-jenis",
    title: "Kenali jenis sebelum memelihara",
    scope: "Panduan umum semua kura-kura (air, semi-akuatik, dan darat)",
    summary:
      "Identifikasi spesies, habitat alami, tahap hidup, dan ukuran dewasa sebelum menyiapkan kandang.",
    paragraphs: [
      "Kebutuhan habitat, pencahayaan, suhu, dan pola makan reptil berbeda jauh antarspesies. Kura-kura air, semi-akuatik, dan darat tidak dapat ditempatkan pada susunan kandang yang sama.",
      "Pastikan nama jenis dan nama ilmiah dikonfirmasi dari sumber yang jelas sebelum membeli perlengkapan. Jangan menebak spesies hanya dari foto atau memakai satu aturan ukuran kandang untuk semua jenis.",
      "Pertimbangkan pula ukuran saat dewasa serta masa hidup kura-kura agar ruang pemeliharaan tetap memadai seiring pertumbuhan.",
    ],
    sources: [SOURCES.merckHome, SOURCES.vcaHousing],
    reviewedAt: GUIDE_REVIEWED_AT,
  },
  {
    key: "habitat",
    title: "Habitat dan ruang gerak",
    scope: "Panduan umum habitat; contoh kura-kura air merujuk cakupan artikel VCA (red-eared slider)",
    summary:
      "Sesuaikan ruang gerak, perbandingan air dan daratan, tempat berlindung, serta keamanan kandang dengan spesies.",
    paragraphs: [
      "Kandang harus menyediakan ruang yang cukup untuk bergerak, beristirahat, dan memilih area suhu yang sesuai dengan karakter spesies. Pada kura-kura air seperti contoh red-eared slider dalam panduan VCA, kandang memadukan area renang dan area kering agar tubuh dapat mengering sepenuhnya.",
      "Kategori habitat saja tidak cukup untuk menetapkan kedalaman air, ukuran tangki, atau kelembapan udara. Parameter angka spesifik harus merujuk profil spesies yang terverifikasi dan tidak boleh disamaratakan ke seluruh kura-kura.",
      "Sediakan tempat berlindung yang aman, mudah dibersihkan, serta bebas dari tepi tajam atau benda kecil yang mudah tertelan. Pastikan penutup dan instalasi listrik aman dari jangkauan air maupun hewan.",
    ],
    sources: [SOURCES.merckHome, SOURCES.vcaHousing],
    reviewedAt: GUIDE_REVIEWED_AT,
  },
  {
    key: "cahaya-suhu",
    title: "Cahaya, panas, dan pemantauan suhu",
    scope: "Panduan umum pencahayaan dan pengatur suhu reptil",
    summary:
      "Pahami beda fungsi lampu pemanas, lampu UVB, termometer, dan pengontrol suhu.",
    paragraphs: [
      "Reptil bergantung pada suhu lingkungan untuk mengatur suhu tubuh. Area kandang perlu memiliki variasi suhu sesuai kebutuhan spesies, bukan satu angka suhu yang diterapkan secara seragam.",
      "Lampu pemanas berfungsi membantu membentuk area hangat, sedangkan lampu UVB berfungsi menyediakan paparan sinar UVB pada konfigurasi yang memerlukannya. Lampu pemanas biasa tidak otomatis menghasilkan UVB kecuali tercantum pada spesifikasi produsen.",
      "Gunakan termometer untuk memantau suhu aktual di titik yang diperlukan, dan pakai pengontrol suhu yang kompatibel dengan pemanas agar panas tidak berlebihan. Jarak pemasangan, durasi penyinaran, serta jadwal penggantian lampu harus mengikuti panduan spesies dan manual produsen alat.",
    ],
    sources: [SOURCES.merckHome, SOURCES.vcaHousing],
    reviewedAt: GUIDE_REVIEWED_AT,
  },
  {
    key: "pakan",
    title: "Pakan menurut spesies dan tahap hidup",
    scope: "Panduan umum pakan; contoh pergeseran diet kura-kura air merujuk cakupan VCA",
    summary:
      "Pilih jenis pakan sesuai spesies dan usia, lalu periksa label formulasi sebelum memberi makan.",
    paragraphs: [
      "Pola makan kura-kura berbeda menurut spesies: sebagian bersifat omnivora, karnivora, atau herbivora. Satu produk pelet tidak cocok untuk seluruh jenis kura-kura.",
      "Pada contoh kura-kura air dalam panduan VCA, komposisi pakan dapat bergeser antara fase muda dan dewasa. Porsi dan frekuensi pemberian makan harus disesuaikan dengan spesies, tahap hidup, serta petunjuk kemasan atau arahan dokter hewan.",
      "Untuk kura-kura air, sisa pakan yang tertinggal di air cepat menurunkan kualitas air. Periksa label produk terkait target spesies, komposisi, dan cara penyimpanan sebelum digunakan.",
    ],
    sources: [SOURCES.merckHome, SOURCES.vcaFeeding],
    reviewedAt: GUIDE_REVIEWED_AT,
  },
  {
    key: "kebersihan",
    title: "Kebersihan kandang dan penanganan aman",
    scope: "Panduan umum kebersihan kandang dan pencegahan kontaminasi",
    summary:
      "Jaga kualitas air atau alas kandang, bersihkan sisa pakan, dan cuci tangan setelah kontak.",
    paragraphs: [
      "Kualitas lingkungan sangat memengaruhi kenyamanan dan kesehatan kura-kura. Bersihkan sisa makanan, pantau kondisi air atau substrat secara berkala, dan jadwalkan pembersihan filter serta perlengkapan sesuai petunjuk alat.",
      "Reptil dan lingkungannya dapat membawa bakteri seperti Salmonella meskipun hewan tampak sehat. CDC menganjurkan untuk selalu mencuci tangan dengan sabun dan air mengalir setelah menyentuh kura-kura, pakan, air, atau permukaan kandangnya.",
      "Hindari mencuci perlengkapan kandang di tempat persiapan makanan manusia, dan jauhkan kura-kura dari area makan. Anak kecil dan kelompok rentan memerlukan perhatian kebersihan ekstra saat berada di sekitar reptil.",
    ],
    sources: [SOURCES.vcaHousing, SOURCES.cdcReptiles],
    reviewedAt: GUIDE_REVIEWED_AT,
  },
  {
    key: "pengamatan",
    title: "Pengamatan rutin dan konsultasi dokter hewan",
    scope: "Panduan umum pengamatan non-medis",
    summary:
      "Catat perubahan perilaku dan kondisi lingkungan sebagai bahan diskusi dengan dokter hewan reptil.",
    paragraphs: [
      "Amati aktivitas harian, nafsu makan, kondisi tempurung, mata, pernapasan, serta suhu dan kebersihan kandang secara rutin. Catatan perubahan yang rapi membantu pemeriksaan saat berkonsultasi.",
      "Panduan pada KuraKita bersifat edukasi pemeliharaan dasar dan tidak menggantikan pemeriksaan medis. Situs ini tidak memberikan diagnosis penyakit, resep, dosis obat atau suplemen, maupun klaim penyembuhan.",
      "Jika muncul tanda tidak biasa seperti lesu berkepanjangan, penolakan makan, atau gangguan pernapasan, segera hubungi dokter hewan yang berpengalaman menangani reptil.",
    ],
    sources: [SOURCES.merckHome, SOURCES.cdcReptiles],
    reviewedAt: GUIDE_REVIEWED_AT,
  },
];

export const EQUIPMENT_GUIDE_ITEMS: EquipmentGuideItem[] = [
  {
    name: "Filter air",
    summary:
      "Membantu menyaring kotoran dan menjaga sirkulasi air pada tangki kura-kura air, namun tetap memerlukan perawatan kandang dan pergantian air berkala.",
    verifyPoints:
      "Periksa kesesuaian kapasitas volume air, laju aliran, posisi intake agar aman bagi hewan, serta jadwal pembersihan media dari produsen.",
  },
  {
    name: "Platform berjemur",
    summary:
      "Menyediakan area kering di atas permukaan air yang dapat diakses kura-kura air untuk mengeringkan tubuh dan berjemur.",
    verifyPoints:
      "Periksa kestabilan dudukan, daya topang terhadap berat hewan, luas permukaan, dan kemiringan tanjakan naik.",
  },
  {
    name: "Lampu UVB",
    summary:
      "Menyediakan paparan sinar UVB pada konfigurasi kandang yang membutuhkannya.",
    verifyPoints:
      "Periksa spesifikasi output UVB, jarak pemasangan, jenis fitting, dan jadwal penggantian bohlam pada manual produsen.",
  },
  {
    name: "Lampu pemanas",
    summary:
      "Membantu menciptakan titik hangat pada area berjemur sesuai gradien suhu yang dibutuhkan spesies.",
    verifyPoints:
      "Pantau suhu aktual dengan termometer, lindungi lampu agar tidak tersentuh hewan atau terciprat air, dan ingat lampu pemanas biasa bukan sumber UVB kecuali tertulis pada spesifikasi.",
  },
  {
    name: "Termometer",
    summary:
      "Mengukur suhu aktual pada area hangat, area sejuk, atau air yang sedang dipantau.",
    verifyPoints:
      "Periksa rentang pengukuran alat, tipe sensor (air atau udara), dan posisi peletakan probe sesuai petunjuk produsen.",
  },
  {
    name: "Pengontrol suhu",
    summary:
      "Membantu mengatur nyala atau daya alat pemanas yang kompatibel agar suhu tetap dalam batas yang diinginkan.",
    verifyPoints:
      "Pastikan batas daya dan jenis pemanas kompatibel dengan pengontrol, serta letakkan sensor di titik yang direkomendasikan manual.",
  },
  {
    name: "Pakan",
    summary:
      "Menyediakan asupan harian sesuai formulasi nutrisi yang tertera pada kemasan produk.",
    verifyPoints:
      "Pastikan target spesies, tahap usia, takaran pemberian, dan cara penyimpanan sesuai label produsen.",
  },
  {
    name: "Tempat berlindung",
    summary:
      "Memberikan ruang teduh dan rasa aman di dalam kandang sesuai ukuran tubuh kura-kura.",
    verifyPoints:
      "Pastikan dimensi pintu dan ruang cukup agar hewan tidak terjepit, bahan tidak tajam atau luntur, serta mudah dicuci.",
  },
];

export const EQUIPMENT_GUIDE_SECTION: GuideSection = {
  key: "perlengkapan",
  title: "Fungsi perlengkapan yang dijual",
  scope:
    "Ringkasan fungsi umum perlengkapan; tidak semua alat wajib untuk setiap spesies",
  summary:
    "Pahami fungsi dasar setiap perlengkapan dan verifikasi kesesuaian SKU dengan manual produsen.",
  paragraphs: [
    "Daftar di bawah merangkum fungsi umum perlengkapan yang biasa tersedia pada katalog KuraKita. Pemilihan alat tetap harus menyesuaikan jenis kura-kura, ukuran kandang, dan spesifikasi resmi dari produsen tiap produk.",
    "Jangan menganggap seluruh perlengkapan wajib digunakan sekaligus. Misalnya, kura-kura darat tidak memakai filter air atau platform renang, dan daya lampu maupun kapasitas filter harus dicocokkan langsung dengan manual SKU.",
  ],
  sources: [SOURCES.merckHome, SOURCES.vcaHousing, SOURCES.vcaFeeding],
  reviewedAt: GUIDE_REVIEWED_AT,
};

export const ALL_GUIDE_SECTIONS: GuideSection[] = [
  ...GUIDE_SECTIONS,
  EQUIPMENT_GUIDE_SECTION,
];

export const VALID_GUIDE_KEYS = new Set(ALL_GUIDE_SECTIONS.map((s) => s.key));

export function getGuideSectionByKey(key: string | null | undefined): GuideSection | null {
  if (!key) return null;
  return ALL_GUIDE_SECTIONS.find((section) => section.key === key) ?? null;
}
