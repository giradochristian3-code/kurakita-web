# KuraKita — cakupan produk

KuraKita adalah katalog UMKM demo akademik bertema kura-kura, perlengkapan habitat, dan panduan perawatan. Pengunjung melihat produk, memfilter berdasarkan habitat atau perlengkapan, membaca spesifikasi serta sumber panduan, kemudian membuka draf pertanyaan WhatsApp dari halaman detail. Tautan WhatsApp tidak mengirim pesan otomatis.

Route publik: `/` untuk beranda, `/produk` untuk katalog, `/paket` untuk bundel, `/produk/[slug]` untuk detail, `/panduan` untuk panduan, dan `/health` untuk status layanan. Tidak ada keranjang, checkout, pembayaran, atau pengiriman hewan. Admin berada di `/admin`, tidak muncul di navigasi publik, dan memerlukan login melalui token pengelola yang telah dikonfigurasi di server.

Database katalog berisi kura-kura air dan perlengkapan. Dua bundel jual lokal, darat dan air, ditambahkan melalui `src/content/bundles.ts` sesuai permintaan pengguna. Pengguna mengizinkan harga contoh: air Rp949.000 dan darat Rp1.399.000. Bundel tampil sebagai produk yang dapat ditanyakan lewat WhatsApp; isi, jenis hewan, ukuran habitat, dan stok perlu dikonfirmasi sebelum jualan. Bundel belum tersimpan di database dan belum dapat diedit melalui admin.

Konten produk dan panduan bersumber dari repository; jangan membuat harga, stok, testimoni, sertifikasi, atau klaim medis baru. Database produksi dan file `.env` tidak disentuh dalam redesign lokal ini.
