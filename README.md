# KuraKita

KuraKita adalah aplikasi web katalog UMKM demo akademik nonkomersial bertema kura-kura dan perlengkapan pemeliharaan untuk tugas Cloud Computing (Vercel Hobby dan Postgres melalui Vercel Marketplace).

## Fitur pada branch redesign lokal

- `/` : beranda ringkas dengan pilihan habitat, empat contoh produk tersedia, dan ringkasan paket.
- `/produk` : katalog lengkap dengan pencarian serta filter darat, air, dan perlengkapan. Tautan lama beranda yang memiliki `q` atau `kategori` dialihkan ke sini.
- `/paket` : perbandingan dua bundel kura-kura, pakan, dan perlengkapan dengan harga paket serta penghematan. Data dan harga contoh bundel ada di `src/content/bundles.ts`, belum dapat diedit melalui admin.
- `/admin/login` : formulir email dan password pengelola; `/admin` : dashboard privat dengan pencarian produk, filter ketersediaan, serta formulir tambah/edit dalam dialog. Konfigurasikan `ADMIN_EMAIL`, `ADMIN_PASSWORD`, dan rahasia penandatangan `ADMIN_WRITE_TOKEN` di server. Tautan admin tidak tampil di navigasi publik.
- `/produk/[slug]` : detail produk, informasi jenis/ukuran kura-kura atau fungsi/cara pakai/kecocokan perlengkapan, tautan panduan terkait, serta draf pesan WhatsApp ter-encode dengan origin deployment aktif. Produk yang tidak ditemukan mengembalikan HTTP 404.
- `/panduan` : pembaca 7 topik perawatan dan fungsi 8 perlengkapan dengan pilihan topik, tombol sebelumnya/berikutnya, anchor (`#habitat`, `#pakan`, `#kebersihan`, `#perlengkapan`, dan lainnya), cakupan, sumber dan tanggal pemeriksaan. Tanpa JavaScript, seluruh topik dan indeks tautan native tetap terbaca.
- `GET /health` : endpoint dinamis tanpa cache (`Cache-Control: no-store`) yang menjalankan query `SELECT 1` ke Postgres. Mengembalikan HTTP 200 saat terhubung dan HTTP 503 saat koneksi/konfigurasi gagal tanpa membocorkan rahasia.

Catatan alur branch tugas: pencarian dan filter kategori sengaja belum dimasukkan pada `main` agar dapat dikerjakan sebagai perubahan terpisah pada branch `feat/catalog-filter` untuk bukti Vercel Preview sesuai rancangan.

## Prasyarat

- Node.js (teruji di Node v26) dan npm
- Database PostgreSQL (Neon atau Supabase Postgres dari Vercel Marketplace, atau Postgres lokal)

## Menjalankan secara lokal

1. Pasang dependency:

```bash
npm install
```

2. Salin contoh variabel lingkungan tanpa rahasia:

```bash
cp .env.example .env.local
```

(Di PowerShell: `Copy-Item .env.example .env.local`)

3. Isi variabel pada `.env.local` (berkas ini diabaikan oleh Git melalui `.gitignore`):

| Variabel | Lingkup | Keterangan |
|---|---|---|
| `DATABASE_URL` | Server | Connection string PostgreSQL dari Vercel Marketplace atau Postgres lokal |
| `ADMIN_WRITE_TOKEN` | Server | Kode acak minimal 32 karakter (contoh generator: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| `WHATSAPP_NUMBER` | Server | Nomor WhatsApp uji milik pemilik proyek, digit internasional tanpa `+` atau spasi (contoh: `6281234567890`) |
| `STUDENT_NAME` | Server | Nama lengkap mahasiswa untuk footer |
| `STUDENT_NIM` | Server | NIM mahasiswa untuk footer |
| `ALLOWED_IMAGE_HOSTS` | Server (opsional) | Host gambar HTTPS eksternal yang diizinkan, dipisahkan koma |

4. Jalankan migrasi tabel `products` dan seed demo yang aman:

```bash
npm run db:migrate
npm run db:seed
```

Skrip `db:seed` memakai `ON CONFLICT (slug) DO NOTHING`, sehingga dapat dijalankan ulang secara eksplisit tanpa menghapus atau menimpa produk yang ditambahkan lewat formulir.

5. Jalankan server pengembangan:

```bash
npm run dev
```

Buka `http://localhost:3000`.

## Validasi lokal

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

## Petunjuk deployment Vercel dan pembuktian PaaS (instruksi)

Langkah berikut merupakan petunjuk yang perlu dijalankan setelah izin koneksi akun, push Git, dan deploy diberikan.

1. **Hubungkan GitHub ke Vercel**
   - Push repository ke `https://github.com/giradochristian3-code/kurakita-web.git` pada branch `main`.
   - Di dashboard Vercel, pilih **Add New > Project** dan impor repository `giradochristian3-code/kurakita-web`.
   - Biarkan framework Next.js terdeteksi otomatis dengan branch produksi `main`.

2. **Pasang Postgres dari Vercel Marketplace**
   - Di proyek Vercel, buka tab **Storage** lalu tambahkan **Neon** (atau **Supabase Postgres**) dari Vercel Marketplace.
   - Hubungkan integrasi ke lingkungan **Production** dan **Preview** sehingga `DATABASE_URL` terpasang.
   - Jika menggunakan nama variabel lain dari integrasi (misalnya `POSTGRES_URL`), salin nilainya ke `DATABASE_URL` di Vercel Environment Variables.

3. **Atur Environment Variables untuk Production dan Preview**
   - Tambahkan `ADMIN_WRITE_TOKEN`, `WHATSAPP_NUMBER`, `STUDENT_NAME`, dan `STUDENT_NIM` pada kedua lingkungan (**Production** dan **Preview**). Lingkungan Preview tidak otomatis menyalin variabel Production jika tidak dicentang.
   - Jangan gunakan prefix `NEXT_PUBLIC_` untuk `DATABASE_URL` atau `ADMIN_WRITE_TOKEN`.

4. **Jalankan migrasi dan seed pada database target**
   - Gunakan `DATABASE_URL` dari database Marketplace (melalui `.env.local` sementara atau shell lokal aman), lalu jalankan `npm run db:migrate` dan `npm run db:seed`.

5. **Risiko database demo bersama antara Production dan Preview**
   - Memakai satu database Postgres yang sama untuk Production dan Preview sah untuk skala tugas, tetapi setiap tambah/edit produk pada URL Preview akan ikut mengubah data yang tampil di Production.
   - Dokumentasikan perilaku ini pada laporan atau gunakan branch/database terpisah jika sudah tersedia.

6. **Alur branch Preview `feat/catalog-filter`**
   - Setelah versi dasar aktif di `main` (Production), buat branch `feat/catalog-filter` untuk menambahkan pencarian nama dan filter kategori (`Semua`, `Kura-kura`, `Perlengkapan`).
   - Push branch untuk mendapatkan URL Preview Vercel, uji pencarian dan filter pada URL Preview, simpan URL Preview dan screenshot, lalu merge ke `main` dan verifikasi perubahan muncul di Production.

7. **Uji persistensi redeploy dan retensi layanan**
   - Tambahkan satu produk melalui `/admin` di Production, lakukan redeploy dari dashboard Vercel, lalu pastikan produk tetap muncul setelah redeploy.
   - Uji `GET /health` mengembalikan HTTP 200 `{"status":"ok","database":"connected"}`.
   - Pertahankan deployment Vercel dan database Postgres tetap aktif sampai penilaian tugas diumumkan.
