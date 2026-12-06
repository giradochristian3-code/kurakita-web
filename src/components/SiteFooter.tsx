import Link from "next/link";
import { BookOpenText, HouseLine, ShieldCheck } from "@/components/Icons";
import type { StudentIdentity } from "@/lib/config";

interface SiteFooterProps {
  identity: StudentIdentity;
}

export function SiteFooter({ identity }: SiteFooterProps) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <p className="footer-brand-title">KuraKita</p>
            <p>
              Kura-kura air dan perlengkapan habitat pilihan untuk akuarium
              bersih, area berjemur kering, dan perawatan harian yang terarah.
            </p>
          </div>

          <nav className="footer-links" aria-label="Tautan footer">
            <Link href="/">
              <HouseLine size={17} weight="regular" className="icon" aria-hidden="true" />
              <span>Katalog</span>
            </Link>
            <Link href="/panduan">
              <BookOpenText size={17} weight="regular" className="icon" aria-hidden="true" />
              <span>Panduan Perawatan</span>
            </Link>
            <Link href="/health">
              <ShieldCheck size={17} weight="regular" className="icon" aria-hidden="true" />
              <span>Status Layanan</span>
            </Link>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 KuraKita. Seluruh hak cipta dilindungi.</p>
          {identity.isConfigured && (
            <p>
              Dikelola oleh {identity.name} ({identity.nim})
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
