"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/Icons";
import { ProductImage } from "@/components/ProductImage";
import { BUNDLES, getBundleBySlug } from "@/content/bundles";
import { mergeSpeciesWithDb } from "@/content/species";
import { getTurtleHabitat } from "@/lib/filter";
import type { Product } from "@/lib/types";
import { formatRupiah } from "@/lib/validation";

type TabKey = "featured" | "turtle" | "equipment" | "bundles";

const FEATURED_SLUGS = [
  "kura-kura-darat-sulcata",
  "kura-kura-air-brazil",
  "filter-air-internal-akuarium",
  "lampu-uvb-reptil-fitting-jepit",
];

interface HomeShowcaseProps {
  products: Product[];
  catalogUnavailable: boolean;
}

export function HomeShowcase({ products, catalogUnavailable }: HomeShowcaseProps) {
  const bundleProducts = BUNDLES.map((bundle) => bundle.product);
  const speciesProducts = mergeSpeciesWithDb(products).map((entry) => entry.product);
  const availableProducts = products.filter((product) => product.availability === "available");
  const hasDbProducts = availableProducts.length > 0;

  const [activeTab, setActiveTab] = useState<TabKey>("featured");

  const combinedAvailable: Product[] = (() => {
    const bySlug = new Map<string, Product>();
    for (const item of availableProducts) bySlug.set(item.slug, item);
    for (const item of speciesProducts) {
      if (!bySlug.has(item.slug) && item.availability === "available") {
        bySlug.set(item.slug, item);
      }
    }
    return Array.from(bySlug.values());
  })();

  const featuredItems: Product[] = (() => {
    const picked = FEATURED_SLUGS.map((slug) =>
      combinedAvailable.find((product) => product.slug === slug)
    ).filter((product): product is Product => Boolean(product));
    if (picked.length < 4) {
      picked.push(
        ...combinedAvailable
          .filter((product) => !picked.some((item) => item.slug === product.slug))
          .slice(0, 4 - picked.length)
      );
    }
    return picked.slice(0, 4);
  })();

  const turtleItems: Product[] = combinedAvailable
    .filter((product) => product.category === "turtle")
    .slice(0, 4);

  const equipmentItems: Product[] = availableProducts
    .filter((product) => product.category === "equipment")
    .slice(0, 4);

  const itemsByTab: Record<TabKey, Product[]> = {
    featured: featuredItems,
    turtle: turtleItems,
    equipment: equipmentItems,
    bundles: bundleProducts,
  };

  const tabs: Array<{ key: TabKey; label: string }> = [
    { key: "featured", label: "Pilihan" },
    { key: "turtle", label: "Kura-kura" },
    { key: "equipment", label: "Perlengkapan" },
    { key: "bundles", label: "Paket hemat" },
  ];

  const visibleItems = itemsByTab[activeTab];
  const viewAllHref =
    activeTab === "bundles"
      ? "/paket"
      : activeTab === "equipment"
        ? "/produk?kategori=equipment"
        : "/produk";
  const viewAllLabel = activeTab === "bundles" ? "Lihat semua paket" : "Lihat semua produk";

  return (
    <section id="daftar-produk" className="home-showcase" aria-label="Etalase pilihan KuraKita">
      <div className="container">
        <div className="showcase-bar">
          <div className="showcase-tabs" role="tablist" aria-label="Kategori pilihan">
            {tabs.map((tab) => {
              const selected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className="showcase-tab"
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <Link href={viewAllHref} className="text-action-link">
            {viewAllLabel} <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        {visibleItems.length > 0 ? (
          <ul
            className={`showcase-grid${visibleItems.length === 2 ? " showcase-grid-two" : ""}`}
            key={activeTab}
          >
            {visibleItems.map((product) => {
              const bundle = getBundleBySlug(product.slug);
              const habitat = getTurtleHabitat(product);
              const imagePath =
                bundle && bundle.habitat === "air"
                  ? "/images/products/turtle-aquatic-b.jpg"
                  : bundle && bundle.habitat === "darat"
                    ? "/images/tortoise-hero.webp"
                    : product.image_path;

              return (
                <li key={product.id}>
                  <Link href={`/produk/${product.slug}`} className="showcase-tile">
                    <div className="showcase-tile-photo">
                      <ProductImage
                        src={imagePath}
                        productName={product.name}
                        sizes={
                          visibleItems.length === 2
                            ? "(max-width: 1023px) 100vw, 50vw"
                            : "(max-width: 1023px) 50vw, 25vw"
                        }
                      />
                    </div>
                    <div className="showcase-tile-body">
                      <h3>{product.name}</h3>
                      <div className="showcase-tile-price">
                        <strong>{formatRupiah(product.price_rupiah)}</strong>
                        {bundle && (
                          <span>
                            Satuan <s>{formatRupiah(bundle.regularPrice)}</s>
                          </span>
                        )}
                      </div>
                      <p className="showcase-tile-meta">
                        {bundle
                          ? `${bundle.items.length} isi paket · Hemat ${formatRupiah(bundle.savings)}`
                          : product.category === "equipment"
                            ? "Perlengkapan · Tersedia"
                            : habitat === "land"
                              ? "Kura-kura darat · Tersedia"
                              : "Kura-kura air · Tersedia"}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="showcase-fallback" role="status">
            <p>
              {catalogUnavailable
                ? "Daftar perlengkapan dari database sedang tidak dapat dimuat saat ini"
                : "Belum ada produk tersedia pada kategori ini"}
            </p>
            <Link href="/produk" className="text-action-link">
              Buka halaman katalog <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        )}

        {catalogUnavailable && !hasDbProducts && visibleItems.length > 0 && (
          <p className="showcase-db-note" role="status">
            Menampilkan daftar jenis kura-kura dan paket lokal. Data stok terbaru dari database dapat dicoba ulang di{" "}
            <Link href="/produk">halaman katalog</Link>
          </p>
        )}
      </div>
    </section>
  );
}
