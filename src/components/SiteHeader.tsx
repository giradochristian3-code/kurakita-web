"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenText, HouseLine } from "@/components/Icons";

export function SiteHeader() {
  const pathname = usePathname();
  const isCatalog = pathname === "/" || pathname.startsWith("/produk/");
  const isGuides = pathname === "/panduan";

  return (
    <header className="site-header">
      <div className="container site-header-inner">
        <Link href="/" className="brand-link">
          <Image
            src="/images/kurakita-logo.jpg"
            alt="Logo KuraKita"
            width={42}
            height={42}
            priority
            className="brand-logo"
          />
          <span className="brand-name">KuraKita</span>
        </Link>

        <nav className="site-nav" aria-label="Navigasi utama">
          <Link
            href="/"
            className="nav-link"
            aria-current={isCatalog ? "page" : undefined}
          >
            <HouseLine size={18} weight="regular" className="icon" aria-hidden="true" />
            <span>Katalog</span>
          </Link>
          <Link
            href="/panduan"
            className="nav-link"
            aria-current={isGuides ? "page" : undefined}
          >
            <BookOpenText size={18} weight="regular" className="icon" aria-hidden="true" />
            <span>Panduan</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
