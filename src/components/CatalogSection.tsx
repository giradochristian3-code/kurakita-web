"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import {
  ArrowsClockwise,
  MagnifyingGlass,
  Package,
  WarningCircle,
  X,
} from "@/components/Icons";
import { ProductCard } from "@/components/ProductCard";
import { filterProducts, type CategoryFilter } from "@/lib/filter";
import type { Product } from "@/lib/types";

interface CatalogSectionProps {
  products: Product[];
  dbError: string | null;
  onRetry: () => void;
}

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "land", label: "Kura-kura darat" },
  { value: "water", label: "Kura-kura air" },
  { value: "equipment", label: "Perlengkapan" },
];

function subscribeToFilters(onChange: () => void) {
  window.addEventListener("popstate", onChange);
  window.addEventListener("kurakita:filters", onChange);
  return () => {
    window.removeEventListener("popstate", onChange);
    window.removeEventListener("kurakita:filters", onChange);
  };
}

function getBrowserSearch() {
  return window.location.search.slice(1);
}

export function CatalogSection({
  products,
  dbError,
  onRetry,
}: CatalogSectionProps) {
  const searchParams = useSearchParams();
  // History updates are immediate; Next's search-param hook updates in a transition.
  const search = useSyncExternalStore(
    subscribeToFilters,
    getBrowserSearch,
    () => searchParams.toString()
  );
  useEffect(() => {
    window.dispatchEvent(new Event("kurakita:filters"));
  }, [searchParams]);
  const params = new URLSearchParams(search);
  const query = params.get("q") ?? "";
  const categoryParam = params.get("kategori");
  const category: CategoryFilter =
    categoryParam === "turtle" || categoryParam === "land" || categoryParam === "water" || categoryParam === "equipment"
      ? categoryParam
      : "all";

  function updateFilters(updates: { q?: string; kategori?: CategoryFilter }) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(updates)) {
      if (!value || (key === "kategori" && value === "all")) {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, value);
      }
    }
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    window.dispatchEvent(new Event("kurakita:filters"));
  }

  const filteredProducts = useMemo(
    () => filterProducts(products, { query, category }),
    [products, query, category]
  );

  const isFiltered = query.trim().length > 0 || category !== "all";

  function resetFilters() {
    updateFilters({ q: "", kategori: "all" });
  }

  return (
    <section
      id="daftar-produk"
      className="page-section catalog-section"
      aria-labelledby="catalog-heading"
    >
      <div className="container">
        <div className="section-header">
          <div>
            <h1 id="catalog-heading">Katalog</h1>
            <p className="section-subcopy">
              Lihat harga dan spesifikasi produk, lalu tanyakan ketersediaannya
              lewat WhatsApp
            </p>
          </div>
          {products.length > 0 && (
            <p className="result-count" aria-live="polite">
              {isFiltered
                ? `Menampilkan ${filteredProducts.length} dari ${products.length} produk`
                : `${products.length} produk`}
            </p>
          )}
        </div>

        {dbError && (
          <div className="notice-strip" role="alert" style={{ marginBottom: "1.5rem" }}>
            <div className="notice-strip-text">
              <WarningCircle
                size={22}
                weight="duotone"
                className="icon"
                aria-hidden="true"
              />
              <div>
                <strong>Koneksi stok database belum aktif</strong>
                <p>{dbError}</p>
              </div>
            </div>
            <button type="button" className="btn btn-secondary" onClick={onRetry}>
              <ArrowsClockwise
                size={18}
                weight="regular"
                className="icon"
                aria-hidden="true"
              />
              <span>Muat ulang</span>
            </button>
          </div>
        )}

        {products.length > 0 && (
          <div className="catalog-toolbar" role="search" aria-label="Filter katalog">
            <div className="search-field">
              <label htmlFor="catalog-search" className="sr-only">
                Cari produk
              </label>
              <div className="search-input-wrap">
                <MagnifyingGlass
                  size={18}
                  weight="regular"
                  className="search-icon"
                  aria-hidden="true"
                />
                <input
                  id="catalog-search"
                  type="search"
                  value={query}
                  onChange={(e) => updateFilters({ q: e.target.value })}
                  placeholder="Cari nama produk, jenis, atau fungsi"
                  className="form-input search-input"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => updateFilters({ q: "" })}
                    aria-label="Hapus kata kunci pencarian"
                  >
                    <X size={16} weight="regular" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="filter-group">
              <span className="sr-only" id="category-filter-label">
                Kategori
              </span>
              <div
                className="filter-tabs"
                role="group"
                aria-labelledby="category-filter-label"
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className="filter-tab"
                    aria-pressed={category === option.value}
                    onClick={() => updateFilters({ kategori: option.value })}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {products.length === 0 ? (
          <div className="empty-state">
            <Package
              size={32}
              weight="duotone"
              className="icon"
              aria-hidden="true"
            />
            <h3>Belum ada produk di etalase</h3>
            <p>
              Stok katalog saat ini masih kosong. Produk akan muncul setelah
              pengelola memperbarui etalase
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state" role="status">
            <MagnifyingGlass
              size={32}
              weight="duotone"
              className="icon"
              aria-hidden="true"
            />
            <h3>{category === "land" && !query ? "Kura-kura darat belum tersedia" : "Tidak ada produk yang cocok"}</h3>
            <p>{category === "land" && !query
              ? "Kura-kura darat satuan belum tersedia, lihat paket berisi kura-kura, pakan, dan perlengkapan kandang"
              : "Produk tidak ditemukan, coba kata kunci lain atau reset filter"}</p>
            {category === "land" && !query && (
              <Link href="/paket#paket-darat" className="btn btn-primary">Lihat paket kura-kura darat</Link>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={resetFilters}
            >
              Reset filter
            </button>
          </div>
        ) : (
          <ul className="product-grid">
            {filteredProducts.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
