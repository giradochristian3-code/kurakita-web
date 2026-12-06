import Link from "next/link";
import {
  ArrowRight,
  ArrowsClockwise,
  CheckCircle,
  Leaf,
  Package,
  PlusCircle,
  WarningCircle,
  Wrench,
} from "@/components/Icons";
import { ProductImage } from "@/components/ProductImage";
import type { Product } from "@/lib/types";
import { formatRupiah } from "@/lib/validation";

interface CatalogSectionProps {
  products: Product[];
  dbError: string | null;
  onRetry: () => void;
  onOpenManager: () => void;
}

export function CatalogSection({
  products,
  dbError,
  onRetry,
  onOpenManager,
}: CatalogSectionProps) {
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
            <p className="result-count">{products.length} produk tersedia di katalog</p>
          )}
        </div>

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
        ) : (
          <ul className="product-grid">
            {products.map((product, index) => {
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
