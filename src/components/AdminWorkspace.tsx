"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowSquareOut, BookOpenText, Package, SignOut } from "@/components/Icons";
import { ProductManager } from "@/components/ProductManager";
import type { Product } from "@/lib/types";

export function AdminWorkspace({ initialProducts }: { initialProducts: Product[] }) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);

  function handleSaved(product: Product, mode: "create" | "edit") {
    setProducts((current) => mode === "create"
      ? [product, ...current]
      : current.map((item) => item.id === product.id ? product : item));
    router.refresh();
  }

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Pengelola toko">
        <Link href="/" className="admin-brand" aria-label="KuraKita, beranda"><Image src="/images/kurakita-wordmark.webp" alt="KuraKita" width={166} height={56} priority /></Link>
        <span className="admin-shop-label">Pengelola toko</span>
        <nav aria-label="Navigasi pengelola">
          <Link href="/admin" aria-current="page"><Package size={21} aria-hidden="true" />Produk</Link>
          <Link href="/panduan"><BookOpenText size={21} aria-hidden="true" />Panduan perawatan</Link>
        </nav>
        <div className="admin-sidebar-bottom">
          <p>KuraKita<span>Manajemen katalog</span></p>
          <form action="/admin/logout" method="post"><button type="submit"><SignOut size={20} aria-hidden="true" />Keluar</button></form>
        </div>
      </aside>
      <div id="admin-content" className="admin-main" tabIndex={-1}>
        <div className="admin-topbar"><span>Katalog toko</span><Link href="/produk">Buka website <ArrowSquareOut size={17} aria-hidden="true" /></Link></div>
        <ProductManager products={products} onSaved={handleSaved} />
      </div>
    </div>
  );
}
