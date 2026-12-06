import Link from "next/link";
import { ArrowLeft, WarningCircle } from "@/components/Icons";

export default function NotFound() {
  return (
    <section className="page-section">
      <div className="container">
        <div className="empty-state">
          <WarningCircle
            size={36}
            weight="duotone"
            className="icon"
            aria-hidden="true"
          />
          <h1>Halaman atau produk tidak ditemukan</h1>
          <p>
            Tautan yang Anda buka tidak tersedia di katalog KuraKita atau slug
            produk belum terdaftar pada database.
          </p>
          <Link href="/" className="btn btn-primary">
            <ArrowLeft
              size={18}
              weight="regular"
              className="icon"
              aria-hidden="true"
            />
            <span>Kembali ke katalog</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
