# PRODUCT.md

- **Nama produk:** KuraKita
- **Jenis:** Katalog UMKM demo akademik nonkomersial bertema kura-kura dan perlengkapan pemeliharaan (tugas Cloud Computing: Vercel Hobby + Postgres dari Vercel Marketplace).
- **Audiens:** Calon pemelihara kura-kura yang ingin membaca spesifikasi produk, memahami perawatan dasar dan fungsi perlengkapan, lalu menanyakan produk lewat draf pesan WhatsApp; serta pengelola katalog yang menambah dan memperbarui data melalui formulir terproteksi `ADMIN_WRITE_TOKEN`.
- **Permukaan utama:**
  - `/` (Katalog showroom + ringkasan panduan + formulir `Kelola produk`; pencarian/filter disimpan untuk branch `feat/catalog-filter`).
  - `/produk/[slug]` (Detail produk dari Postgres + informasi jenis/perlengkapan + tombol WhatsApp non-otomatis + 404).
  - `/panduan` (Panduan perawatan bersumber dan fungsi 8 perlengkapan umum, konten statis repository).
  - `/health` (Endpoint dinamis no-store yang menjalankan query `SELECT 1` ke Postgres).
- **Batasan keras:** Tidak ada akun pembeli, keranjang, pembayaran, pengiriman hewan, testimoni palsu, statistik rekaan, atau klaim diagnosis/pengobatan medis.
- **Komitmen merek yang dikunci pengguna:** Logo gambar emblem KuraKita (`public/images/kurakita-logo.jpg`), ikon memakai Phosphor (`@phosphor-icons/react`), tipografi khusus yang sesuai, dan fotografi produk/editorial yang terarah.
