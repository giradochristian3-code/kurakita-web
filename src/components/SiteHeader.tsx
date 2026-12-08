"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { List, MagnifyingGlass, X } from "@/components/Icons";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  const navigation = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const onPackage = pathname === "/paket" || pathname.startsWith("/produk/paket-kura-kura-");
  const links = [
    { href: "/", label: "Beranda", active: pathname === "/" },
    { href: "/produk", label: "Katalog", active: pathname.startsWith("/produk") && !onPackage },
    { href: "/desain-kandang", label: "Desain kandang", active: pathname === "/desain-kandang" },
    { href: "/paket", label: "Paket hemat", active: onPackage },
    { href: "/panduan", label: "Panduan", active: pathname === "/panduan" },
  ];
  function closePanels() {
    setMenuOpen(false);
    setSearchOpen(false);
  }
  return (
    <header className="site-header" onKeyDown={event => {
      if (event.key !== "Escape") return;
      if (searchOpen) searchButton.current?.focus();
      else if (menuOpen) menuButton.current?.focus();
      closePanels();
    }}>
      <div className="container site-header-inner">
        <Link href="/" className="brand-link" aria-label="KuraKita, beranda" onClick={closePanels}>
          <Image src="/images/kurakita-wordmark.webp" alt="KuraKita" width={166} height={56} priority className="brand-logo" />
        </Link>
        <nav ref={navigation} id="store-navigation" className={`store-navigation${menuOpen ? " is-open" : ""}`} aria-label="Navigasi utama">
          {links.map(link => <Link key={link.href} href={link.href} className="nav-link" aria-current={link.active ? "page" : undefined} onClick={closePanels}>{link.label}</Link>)}
        </nav>
        <form id="header-search-form" action="/produk" method="get" role="search" className={`header-search${searchOpen ? " is-open" : ""}`}>
          <label className="sr-only" htmlFor="header-search">Cari di katalog</label>
          <input ref={searchInput} id="header-search" type="search" name="q" placeholder="Cari produk" />
          <button type="submit" aria-label="Cari produk"><MagnifyingGlass size={20} aria-hidden="true" /></button>
        </form>
        <div className="header-mobile-actions">
          <button ref={searchButton} type="button" className="header-icon-button" aria-label={searchOpen ? "Tutup pencarian" : "Buka pencarian"} aria-expanded={searchOpen} aria-controls="header-search-form" onClick={() => {
            setMenuOpen(false);
            setSearchOpen(!searchOpen);
            if (!searchOpen) requestAnimationFrame(() => searchInput.current?.focus());
          }}><MagnifyingGlass size={23} aria-hidden="true" /></button>
          <button ref={menuButton} type="button" className="header-icon-button" aria-label={menuOpen ? "Tutup navigasi" : "Buka navigasi"} aria-expanded={menuOpen} aria-controls="store-navigation" onClick={() => {
            setSearchOpen(false);
            setMenuOpen(!menuOpen);
            if (!menuOpen) requestAnimationFrame(() => navigation.current?.querySelector<HTMLAnchorElement>("a")?.focus());
          }}>{menuOpen ? <X size={25} aria-hidden="true" /> : <List size={25} aria-hidden="true" />}</button>
        </div>
      </div>
      {pathname === "/panduan" && <div className="reading-progress" aria-hidden="true" />}
    </header>
  );
}
