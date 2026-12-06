# Referensi Desain KuraKita (12 Referensi Serupa)

Dokumen ini merangkum 12 referensi desain situs katalog nyata di ranah aquascape, reptil/vivarium, botani, dan katalog kerajinan natural yang ditelaah sebagai pembanding kualitas visual dan arsitektur informasi KuraKita (tanpa menyalin kode, teks, atau aset referensi).

| No | Referensi | Ranah | Pola yang Dipelajari untuk KuraKita |
|---|---|---|---|
| 1 | **Aqua Design Amano (ADA)** (`adana.co.jp`) | Aquascape & ekosistem air | Ruang napas visual yang tenang, fokus fotografi habitat air jernih, dan presentasi alat yang presisi tanpa hiruk pikuk promo. |
| 2 | **Buce Plant** (`buceplant.com`) | Flora & perlengkapan akuatik | Struktur spesifikasi habitat yang mudah dipindai dan pemisahan jelas antara kebutuhan pemula serta detail teknis. |
| 3 | **Aquatic Arts** (`aquaticarts.com`) | Spesimen air & perlengkapan | Pemisahan tegas antara hewan hidup dan barang kering serta penjelasan perawatan yang jujur. |
| 4 | **Josh's Frogs** (`joshsfrogs.com`) | Reptil, amfibi, & vivarium | Integrasi erat antara kartu/halaman produk dengan lembar perawatan spesies (care sheet). |
| 5 | **The Bio Dude** (`thebiodude.com`) | Habitat bioaktif reptil | Penjelasan produk berbasis fungsi ekosistem (filtrasi, alas, ruang berlindung), bukan sekadar daftar barang. |
| 6 | **Arcadia Reptile** (`arcadiareptile.com`) | Pencahayaan UVB & pemanas reptil | Pendekatan keselamatan teknis yang memisahkan lampu panas dan UVB serta menekankan manual produsen. |
| 7 | **The Sill** (`thesill.com`) | Katalog tanaman & panduan | Pengelompokan katalog bersih, tipografi editorial yang ramah, dan ringkasan kebutuhan perawatan per item. |
| 8 | **Patch Plants** (`patchplants.com`) | Katalog tanaman pemula | Bahasa perawatan tanpa jargon berlebih, ukuran/status yang langsung terbaca, dan ruang kosong terstruktur. |
| 9 | **Bloomist** (`bloomist.com`) | Objek natural & botani | Palet bumi hangat (batu kapur krem, lumut gelap, terakota), fotografi cahaya alami, dan tata letak editorial yang tenang. |
| 10 | **Heath Ceramics** (`heathceramics.com`) | Katalog kerajinan studio | Kejujuran material lewat foto studio netral di atas batu/linen, tanpa hiasan grafis berlebih. |
| 11 | **Niwaki** (`niwaki.com`) | Peralatan kebun editorial | Memperlakukan perlengkapan fungsional secara rapi dengan catatan penggunaan dan pemeliharaan ala buku lapangan. |
| 12 | **Terrain** (`shopterrain.com`) | Living & ruang luar natural | Ritme bagian yang bervariasi antara bidang editorial gelap/batu hangat dan grid produk bersih. |

## Sintesis Keputusan Redesign KuraKita

1. **Identitas Dunia Visual ("Field Guide & Specimen Showroom"):** memadukan ketenangan editorial katalog kerajinan/botani (Bloomist, Heath Ceramics, Niwaki) dengan kejujuran informasi perawatan reptil/aquascape (ADA, Josh's Frogs, Arcadia Reptile).
2. **Tipografi Sengaja (Bebas Default AI):** memakai `Vollkorn` (serif organik bergaya buku sejarah alam dengan italic tegas untuk nama ilmiah spesies) dan `Figtree` (sans-serif humanis bersih dengan angka tabular untuk harga Rupiah), dimuat self-hosted lewat `next/font/google`.
3. **Sistem Ikon Konsisten:** seluruh ikon antarmuka memakai `@phosphor-icons/react` (bukan Lucide dan bukan emoji) untuk penanda kategori, status, perawatan, WhatsApp, dan navigasi.
4. **Palet Terkomitmen:** latar batu kapur krem (`#F4EFE4`), permukaan kertas hangat (`#FBF8F1`), bidang editorial hijau kolam dalam (`#173226`) untuk zona komitmen visual (hero/panduan/footer), dan satu aksen terakota (`#A1421E`) khusus tindakan utama.
5. **Fotografi Kohesif:** setiap produk simulasi serta banner hero dan panduan memiliki foto berarah cahaya natural yang seragam di bawah `public/images/`, sambil mempertahankan fallback jujur `Foto belum tersedia` bila data baru tidak mencantumkan foto.
