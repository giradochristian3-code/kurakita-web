# DESIGN.md

## Identitas Visual KuraKita ("Sunlit Wet-Stone & River-Canopy Showroom")

- **Arah:** Toko katalog UMKM kura-kura air dan perlengkapan habitat bergaya showroom arsitektural jernih (terinspirasi Aqua Design Amano, Niwaki, Heath Ceramics), menolak pola klise AI (latar krem+serif+terakota dan split-hero kartu melayang).
- **Dial:** `ENERGY 2 / RHYTHM 2 / MOTION 1` (hero fotografi penuh tepi-ke-tepi, galeri produk tanpa kotak kartu berat, bidang editorial gelap hijau kanopi `#0E2A22` dengan indeks garis rambut, mikro-interaksi hover halus yang berhenti pada `prefers-reduced-motion: reduce`).

## Palet Warna (Teruji WCAG AA >= 4.5:1 teks, >= 3.0:1 UI)

| Token | Nilai | Peran |
|---|---|---|
| `--bg-page` | `#F7F8F6` | Latar mineral putih dingin |
| `--bg-surface` | `#FFFFFF` | Permukaan murni header, pita kategori, dan panel pengelola |
| `--bg-subtle` | `#EDF1EE` | Bidang lembut placeholder foto dan catatan panduan |
| `--bg-canopy` | `#0E2A22` | Bidang komitmen gelap hijau kanopi sungai (panduan & footer) |
| `--text-primary` | `#111916` | Teks utama basal gelap (16.78:1) |
| `--text-secondary` | `#43514A` | Teks sekunder lumut batu (7.84:1) |
| `--text-on-canopy` | `#F4F7F5` | Teks utama di atas bidang gelap (14.18:1) |
| `--text-on-canopy-muted` | `#C6D5CD` | Teks sekunder di atas bidang gelap (10.05:1) |
| `--accent` | `#146C43` | Satu aksen tindakan zamrud botani (6.45:1 dengan putih) |
| `--accent-on-canopy` | `#85D4AD` | Aksen giok terang pada bidang gelap (8.75:1) |
| `--border-hairline` | `#DCE1DC` | Garis pemisah struktural 1 px |
| `--border-control` | `#68746E` | Garis input & tombol (>= 4.87:1) |
| `--border-canopy` | `#5D7D70` | Garis pemisah indeks pada bidang gelap (3.37:1) |

## Tipografi

- **Display & Judul:** `Bricolage Grotesque` (500, 600, 700, tracking rapat `-0.03em`), dimuat via `next/font/google`.
- **Teks Tubuh & UI:** `Source Sans 3` (400, 500, 600, 700, `tabular-nums`), dimuat via `next/font/google`.
- **Nama Ilmiah Spesies:** `Source Serif 4` italic (400, 500), dimuat via `next/font/google`.

## Sistem Ikon & Fotografi

- **Ikon:** `@phosphor-icons/react/dist/ssr` (bobot konsisten, 0 Lucide, 0 emoji).
- **Fotografi:** 11 aset lokal di `public/images/` (logo emblem, hero akuarium penuh, banner panduan, dan 8 foto produk studio/alam).
