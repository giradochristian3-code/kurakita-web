"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowsClockwise,
  CheckCircle,
  Leaf,
  MagnifyingGlass,
  Package,
  PlusCircle,
  WarningCircle,
  Wrench,
  X,
} from "@/components/Icons";
import { ProductImage } from "@/components/ProductImage";
import { filterProducts, type CategoryFilter } from "@/lib/filter";
import type { Product } from "@/lib/types";
import { formatRupiah } from "@/lib/validation";

interface CatalogSectionProps {
  products: Product[];
  dbError: string | null;
  onRetry: () => void;
  onOpenManager: () => void;
}

const CATEGORY_OPTIONS: { value: CategoryFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "turtle", label: "Kura-kura" },
  { value: "equipment", label: "Perlengkapan" },
];

export function CatalogSection({
  products,
  dbError,
  onRetry,
  onOpenManager,
}: CatalogSectionProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");

  const filteredProducts = useMemo(
    () => filterProducts(products, { query, category }),
    [products, query, category]
  );

  const isFiltered = query.trim().length > 0 || category !== "all";

  function resetFilters() {
    setQuery("");
    setCategory("all");
  }

  return (
    <section
      id="daftar-produk"
      className="page-section"
      aria-labelledby="catalog-heading"
    >
      <div className="container">
        <div className="section-header">
          <div>
            <h2 id="catalog-heading">Katalog KuraKita</h2>
            <p className="section-subcopy">
              Pilih produk untuk melihat spesifikasi lengkap, panduan perawatan
              terkait, dan pemesanan melalui WhatsApp.
            </p>
          </div>
          {!dbError && (
            <p className="result-count" aria-live="polite">
              {isFiltered
                ? `Menampilkan ${filteredProducts.length} dari ${products.length} produk`
                : `${products.length} produk tersedia di katalog`}
            </p>
          )}
        </div>

        {!dbError && products.length > 0 && (
          <div className="catalog-toolbar" role="search" aria-label="Filter katalog">
            <div className="search-field">
              <label htmlFor="catalog-search" className="form-label">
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
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari nama produk, jenis, atau fungsi..."
                  className="form-input search-input"
                />
                {query.length > 0 && (
                  <button
                    type="button"
                    className="search-clear-btn"
                    onClick={() => setQuery("")}
                    aria-label="Hapus kata kunci pencarian"
                  >
                    <X size={16} weight="regular" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            <div className="filter-group">
              <span className="form-label" id="category-filter-label">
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
                    onClick={() => setCategory(option.value)}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {dbError ? (
          <div className="notice-strip" role="alert">
            <div className="notice-strip-text">
              <WarningCircle
                size={22}
                weight="duotone"
                className="icon"
                aria-hidden="true"
              />
              <div>
                <strong>Katalog sedang tidak dapat diakses</strong>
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
        ) : products.length === 0 ? (
          <div className="empty-state">
            <Package
              size={32}
              weight="duotone"
              className="icon"
              aria-hidden="true"
            />
            <h3>Belum ada produk di etalase</h3>
            <p>
              Stok katalog saat ini masih kosong. Pengelola toko dapat
              menambahkan produk baru melalui menu Kelola produk di bawah.
            </p>
            <button
              type="button"
              className="btn btn-primary"
              onClick={onOpenManager}
            >
              <PlusCircle
                size={18}
                weight="regular"
                className="icon"
                aria-hidden="true"
              />
              <span>Tambah produk</span>
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state" role="status">
            <MagnifyingGlass
              size={32}
              weight="duotone"
              className="icon"
              aria-hidden="true"
            />
            <h3>Tidak ada produk yang cocok</h3>
            <p>
              Tidak ditemukan produk untuk kata kunci atau kategori yang
              dipilih. Ubah pencarian atau reset filter untuk melihat seluruh
              katalog.
            </p>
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
            {filteredProducts.map((product, index) => {
              const isTurtle = product.category === "turtle";
              const categoryLabel = isTurtle ? "Kura-kura" : "Perlengkapan";
              const isAvailable = product.availability === "available";

              return (
                <li key={product.id} className="product-card">
                  <Link
                    href={`/produk/${product.slug}`}
                    aria-label={`Lihat detail ${product.name}`}
                  >
                    <ProductImage
                      src={product.image_path}
                      productName={product.name}
                      priority={index === 0}
                    />
                  </Link>

                  <div className="product-card-body">
                    <div className="product-meta-line">
                      <span className="category-label">
                        {isTurtle ? (
                          <Leaf
                            size={15}
                            weight="duotone"
                            className="icon"
                            aria-hidden="true"
                          />
                        ) : (
                          <Wrench
                            size={15}
                            weight="duotone"
                            className="icon"
                            aria-hidden="true"
                          />
                        )}
                        <span>{categoryLabel}</span>
                      </span>

                      <span
                        className={
                          isAvailable
                            ? "status-label status-available"
                            : "status-label status-unavailable"
                        }
                      >
                        {isAvailable ? (
                          <CheckCircle
                            size={14}
                            weight="duotone"
                            className="icon"
                            aria-hidden="true"
                          />
                        ) : (
                          <WarningCircle
                            size={14}
                            weight="duotone"
                            className="icon"
                            aria-hidden="true"
                          />
                        )}
                        <span>{isAvailable ? "Tersedia" : "Stok habis"}</span>
                      </span>
                    </div>

                    <h3 className="product-card-title">
                      <Link href={`/produk/${product.slug}`}>
                        {product.name}
                      </Link>
                    </h3>
                    <p className="product-price">
                      {formatRupiah(product.price_rupiah)}
                    </p>
                    <p className="product-excerpt">{product.description}</p>

                    <div className="product-card-footer">
                      <Link
                        href={`/produk/${product.slug}`}
                        className="text-action-link"
                      >
                        <span>Lihat detail produk</span>
                        <ArrowRight
                          size={16}
                          weight="regular"
                          className="icon"
                          aria-hidden="true"
                        />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
