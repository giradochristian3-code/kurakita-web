import Image from "next/image";
import Link from "next/link";
import type { StudentIdentity } from "@/lib/config";

export function SiteFooter({ identity }: { identity: StudentIdentity }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link href="/" aria-label="KuraKita, beranda"><Image src="/images/kurakita-wordmark.webp" alt="KuraKita" width={200} height={51} /></Link>
            <p>Kura-kura darat, air, pakan, dan perlengkapan untuk menyiapkan habitatnya</p>
          </div>
          <nav className="footer-column" aria-label="Katalog footer">
            <h2>Pilih kebutuhan</h2>
            <Link href="/produk?kategori=land">Kura-kura darat</Link>
            <Link href="/produk?kategori=water">Kura-kura air</Link>
            <Link href="/produk?kategori=equipment">Perlengkapan &amp; pakan</Link>
          </nav>
          <nav className="footer-column" aria-label="Belanja dan perawatan">
            <h2>Belanja &amp; perawatan</h2>
            <Link href="/produk">Semua produk</Link>
            <Link href="/desain-kandang">Desain kandang</Link>
            <Link href="/paket">Paket hemat</Link>
            <Link href="/panduan">Panduan perawatan</Link>
          </nav>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 KuraKita</p>
          {identity.isConfigured && <p>Dikelola oleh {identity.name} ({identity.nim})</p>}
          <div className="footer-bottom-links">
            <Link href="/admin">Kelola katalog</Link>
            <Link href="/health">Status layanan</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
