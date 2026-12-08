# KuraKita: panduan identitas

KuraKita adalah etalase kura-kura air dan perlengkapan, sekaligus tempat memulai persiapan habitat kura-kura darat maupun air. Katalog darat menampilkan bundel lokal kura-kura, pakan, dan perlengkapan. Harga contohnya disetujui pengguna; jenis dan stok dikonfirmasi saat inquiry.

## Logo dan warna

Wordmark `public/images/kurakita-wordmark.webp` menampilkan kura-kura darat bercorak oker/cokelat, terinspirasi anatomi foto pengguna tanpa menyalin logo referensi. Pasang pada latar terang dengan ruang kosong di sekelilingnya; jangan beri bayangan, gradien, atau bingkai dekoratif.

Warna aplikasi berasal dari tempurung, tanah, dan kertas: halaman `#faf7f0`, permukaan kartu `#ffffff`, permukaan sekunder `#f2ebe0`, teks `#262626`, teks sekunder `#5c564d`, tindakan `#674018`, olive kategori `#4b5a39`. Semua peran warna mengacu pada token di `src/app/globals.css`.

## Tipografi dan tata letak

Bricolage Grotesque untuk heading utama (`h1`, `h2`), Source Sans 3 untuk sub-heading (`h3`, `h4`), isi, dan kontrol, serta Source Serif 4 italic untuk nama ilmiah saja.

Skala sudut terdiri dari tiga tingkat: `8px` untuk kontrol dan lencana (`--radius-control`), `12px` untuk kartu dan media (`--radius-card`), serta `16px` untuk panggung hero, kartu habitat, dan dialog (`--radius-stage`).

Kartu produk berlatar putih dengan bingkai hairline, foto 4:3 penuh dari tepi ke tepi, kategori, judul, harga, dan ketersediaan yang terbaca di mobile maupun desktop tanpa ornamen panah berlebih. Foto hewan atau produk menjadi fokus tanpa double-frame dekoratif. Ikon menggunakan Phosphor dan tindakan selalu punya label.

Panduan perawatan menampilkan satu topik per tampilan dengan sumber rujukan dan cakupan spesies. Bundel jual memiliki harga paket, pembanding harga satuan, daftar isi, dan inquiry WhatsApp. Harga contoh disimpan sebagai data lokal tanpa perubahan database.
