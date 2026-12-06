# Outline Laporan Tugas Cloud Computing (3-5 Halaman)

Nama berkas luaran yang diminta: `CC-Vercel-[NIM]-[Nama].pdf`
Status: kerangka siap diisi setelah deployment, pengujian publik, dan pengambilan screenshot dari akun mahasiswa selesai dilakukan. Semua angka waktu, biaya, region, dan pengalaman IaaS wajib diisi dari bukti nyata proyek/UTS, bukan angka rekaan.

## Halaman 1: Konsep KuraKita, Identitas, dan Arsitektur

- Judul tugas, identitas mahasiswa (`[ISI: STUDENT_NAME]`, `[ISI: STUDENT_NIM]`), mata kuliah, dan tautan repository (`https://github.com/giradochristian3-code/kurakita-web.git`).
- Konsep singkat KuraKita: katalog UMKM demo akademik nonkomersial bertema kura-kura dan perlengkapan, dengan detail produk, panduan perawatan bersumber, dan draf pesan WhatsApp.
- Batas cakupan: tanpa checkout, pembayaran, akun pembeli, atau pengiriman hewan.
- Ringkasan arsitektur: Next.js App Router + TypeScript di Vercel Hobby, Postgres dari Vercel Marketplace (driver `pg` server-side), panduan statis di repository, proteksi mutasi memakai `ADMIN_WRITE_TOKEN` di body POST, dan endpoint dinamis `/health`.
- Transparansi bantuan AI/template: jelaskan bagian yang dibantu AI (perancangan, kode awal, tes) serta verifikasi manual yang dilakukan mahasiswa.

## Halaman 2: Koneksi GitHub ke Vercel dan Riwayat Deployment Produksi

- Proses menghubungkan repository GitHub `giradochristian3-code/kurakita-web` ke proyek Vercel.
- Penjelasan auto-deploy setiap push ke branch `main`.
- Tabel catatan deployment nyata:
  - Commit / deskripsi perubahan: `[ISI DARI RIWAYAT GIT]`
  - Waktu build & deploy nyata: `[ISI DARI LOG VERCEL]`
  - URL Produksi (`*.vercel.app`): `[ISI URL PRODUKSI NYATA]`
- Bukti screenshot:
  1. Halaman Vercel Project / Deployments yang menampilkan beberapa deployment otomatis dan identitas akun Vercel mahasiswa.
  2. Halaman beranda KuraKita (`/`) yang dibuka pada jendela privat tanpa login, memperlihatkan label demo dan footer nama serta NIM.

## Halaman 3: Branch `feat/catalog-filter`, Preview Deployment, dan Merge ke Produksi

- Alasan pemisahan fitur pencarian dan filter kategori pada branch `feat/catalog-filter`.
- URL Preview Vercel yang dapat diakses dosen: `[ISI URL PREVIEW NYATA]`.
- Hasil uji pada Preview sebelum merge:
  - Pencarian nama produk, filter Semua / Kura-kura / Perlengkapan, dan keadaan pencarian tanpa hasil + reset filter.
  - Uji tautan WhatsApp pada halaman detail produk memakai origin Preview.
- Bukti screenshot:
  1. Daftar branch / Pull Request GitHub yang memperlihatkan akun GitHub mahasiswa.
  2. Tampilan fitur pencarian dan filter pada URL Preview sebelum merge.
  3. Tampilan produksi setelah merge ke `main` yang membuktikan fitur muncul di URL produksi.

## Halaman 4: Integrasi Database Postgres Marketplace, Persistensi, `/health`, dan Keamanan Konfigurasi

- Layanan Postgres yang dipasang dari Vercel Marketplace (`[ISI: Neon / Supabase Postgres]`) dan region database (`[ISI REGION NYATA DARI DASHBOARD]`).
- Struktur tabel `products`, cara migrasi (`npm run db:migrate`), dan seed aman (`npm run db:seed`).
- Uji tambah dan tampil data melalui formulir `Kelola produk` di produksi, diikuti redeploy untuk membuktikan data bertahan di Postgres.
- Penjelasan risiko penggunaan satu database demo bersama antara Preview dan Production (atau keterangan jika memakai database terpisah).
- Pengujian `/health`:
  - Jalur berhasil (HTTP 200, `{"status":"ok","database":"connected"}`).
  - Jalur gagal (HTTP 503, `{"status":"error","database":"unavailable"}` pada pengujian lokal/unit tanpa merusak database aktif).
- Pengelolaan environment variable (`DATABASE_URL`, `ADMIN_WRITE_TOKEN`, `WHATSAPP_NUMBER`, `STUDENT_NAME`, `STUDENT_NIM`) untuk Production dan Preview.
- Bukti screenshot (nilai rahasia disamarkan):
  1. Daftar Environment Variables di Vercel (nama variabel terlihat, nilai tersembunyi, identitas akun terlihat).
  2. Data baru hasil form yang tetap tampil setelah redeploy.
  3. Respons `/health` di browser atau terminal beserta konteks akun/URL nyata.

## Halaman 5: Analisis Perbandingan PaaS (Vercel) vs IaaS (Tugas UTS) dan Refleksi UMKM

Lengkapi tabel perbandingan berikut dengan catatan nyata dari proyek ini dan tugas UTS sebelumnya (jangan memakai angka rekaan):

| Aspek perbandingan | PaaS (Vercel Hobby + Postgres Marketplace) | IaaS (Pengalaman Tugas UTS) |
|---|---|---|
| Langkah deployment | `[ISI: jumlah langkah nyata dari push Git hingga live]` | `[ISI: provisioning VM, web server, reverse proxy, SSL, dll. dari UTS]` |
| Waktu deployment | `[ISI: durasi nyata tercatat di log Vercel]` | `[ISI: durasi setup & deploy nyata pada UTS]` |
| Tanggung jawab pengelolaan | `[ISI: fokus kode, env var, skema DB; OS/runtime/TLS dikelola platform]` | `[ISI: kelola OS, patch keamanan, proses server, database, firewall]` |
| Biaya | `[ISI: paket Hobby nonkomersial Rp 0 / tier gratis yang dipakai + batasannya]` | `[ISI: biaya/kredit nyata yang diketahui dari UTS]` |
| Lokasi data (region) | `[ISI: region fungsi Vercel & region Postgres yang terkonfigurasi]` | `[ISI: region VM/server pada UTS]` |

Refleksi penutup:
- Kapan UMKM cocok memilih PaaS: tim kecil, katalog web atau aplikasi standar yang butuh rilis cepat, auto-deploy, preview, dan minim beban administrasi server (dengan catatan paket komersial berbayar diperlukan saat dipakai operasional toko nyata).
- Kapan UMKM perlu mempertimbangkan IaaS: kebutuhan konfigurasi sistem khusus, kontrol penuh lokasi/kepatuhan data, beban kerja persisten non-serverless, atau struktur biaya jangka panjang pada trafik besar yang sudah memiliki tenaga operasional infrastruktur.
