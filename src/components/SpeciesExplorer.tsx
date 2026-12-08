"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpenText,
  BowlFood,
  CheckCircle,
  Compass,
  Drop,
  Leaf,
  Ruler,
  WarningCircle,
} from "@/components/Icons";
import { ProductImage } from "@/components/ProductImage";
import { mergeSpeciesWithDb } from "@/content/species";
import type { Product } from "@/lib/types";
import { withoutTrailingPeriod } from "@/lib/ui-copy";
import { formatRupiah } from "@/lib/validation";

interface SpeciesExplorerProps {
  dbProducts: Product[];
}

export function SpeciesExplorer({ dbProducts }: SpeciesExplorerProps) {
  const entries = useMemo(() => mergeSpeciesWithDb(dbProducts), [dbProducts]);
  const [habitat, setHabitat] = useState<"land" | "water">("land");
  const [selectedSlugs, setSelectedSlugs] = useState<{ land: string; water: string }>({
    land: "kura-kura-darat-sulcata",
    water: "kura-kura-air-brazil",
  });

  const landCount = entries.filter((entry) => entry.habitat === "land").length;
  const waterCount = entries.filter((entry) => entry.habitat === "water").length;
  const visibleEntries = entries.filter((entry) => entry.habitat === habitat);

  const selectedEntry =
    visibleEntries.find((entry) => entry.product.slug === selectedSlugs[habitat]) ??
    visibleEntries[0];

  if (!selectedEntry) return null;

  const { product } = selectedEntry;
  const isAvailable = product.availability === "available";

  return (
    <section
      id="pilihan-jenis"
      className="species-explorer"
      aria-labelledby="species-explorer-heading"
    >
      <div className="container">
        <div className="species-explorer-head">
          <div>
            <h2 id="species-explorer-heading">Pilihan jenis kura-kura</h2>
            <p>
              Bandingkan jenis kura-kura darat dan air beserta harga dan karakter
              perawatannya sebelum memilih hewan satuan
            </p>
          </div>

          <div
            className="species-habitat-tabs"
            role="tablist"
            aria-label="Filter habitat kura-kura"
          >
            <button
              type="button"
              role="tab"
              aria-selected={habitat === "land"}
              className="species-habitat-tab"
              onClick={() => setHabitat("land")}
            >
              <Leaf size={17} weight="duotone" aria-hidden="true" />
              <span>Kura-kura darat ({landCount})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={habitat === "water"}
              className="species-habitat-tab"
              onClick={() => setHabitat("water")}
            >
              <Drop size={17} weight="duotone" aria-hidden="true" />
              <span>Kura-kura air ({waterCount})</span>
            </button>
          </div>
        </div>

        <div className="species-split">
          <div className="species-list-col">
            <ul
              className="species-list"
              role="listbox"
              aria-label={
                habitat === "land"
                  ? "Daftar jenis kura-kura darat"
                  : "Daftar jenis kura-kura air"
              }
            >
            {visibleEntries.map((entry) => {
              const isSelected = entry.product.slug === selectedEntry.product.slug;
              const entryAvailable = entry.product.availability === "available";
              return (
                <li key={entry.product.slug}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`species-option${isSelected ? " is-active" : ""}`}
                    onClick={() =>
                      setSelectedSlugs((prev) => ({
                        ...prev,
                        [habitat]: entry.product.slug,
                      }))
                    }
                  >
                    <div className="species-option-thumb">
                      <ProductImage
                        src={entry.product.image_path}
                        productName={entry.product.name}
                        sizes="96px"
                      />
                    </div>
                    <div className="species-option-info">
                      <span className="species-option-name">
                        {entry.shortName}
                      </span>
                      {entry.cautionBadge && (
                        <span
                          className={`species-caution-chip is-${entry.cautionLevel}`}
                        >
                          <WarningCircle size={12} weight="fill" aria-hidden="true" />
                          <span>{entry.cautionBadge}</span>
                        </span>
                      )}
                      {entry.product.scientific_name && (
                        <span className="species-option-latin">
                          {entry.product.scientific_name}
                        </span>
                      )}
                      <span className="species-option-size">
                        {entry.product.size_note || (habitat === "land" ? "Kura-kura darat" : "Kura-kura air")}
                      </span>
                    </div>
                    <div className="species-option-price">
                      <strong>{formatRupiah(entry.product.price_rupiah)}</strong>
                      <span
                        className={
                          entryAvailable
                            ? "species-option-stock is-available"
                            : "species-option-stock is-sold"
                        }
                      >
                        {entryAvailable ? "Tersedia" : "Stok habis"}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
            </ul>

            <Link
              href={`/produk?kategori=${habitat}`}
              className="species-list-footer"
            >
              <span>
                {habitat === "land"
                  ? "Lihat semua kura-kura darat di katalog"
                  : "Lihat semua kura-kura air di katalog"}
              </span>
              <ArrowRight size={16} weight="regular" aria-hidden="true" />
            </Link>
          </div>

          <article
            className="species-detail-panel"
            aria-live="polite"
            aria-labelledby="selected-species-title"
          >
            <div className="species-detail-photo">
              <ProductImage
                src={product.image_path}
                productName={product.name}
                sizes="(max-width: 1023px) 100vw, 48vw"
              />
            </div>

            <div className="species-detail-body">
              <div className="species-detail-meta">
                <span className="species-habitat-pill">
                  {habitat === "land" ? (
                    <Leaf size={14} weight="duotone" aria-hidden="true" />
                  ) : (
                    <Drop size={14} weight="duotone" aria-hidden="true" />
                  )}
                  <span>
                    {habitat === "land" ? "Kura-kura darat" : "Kura-kura air"}
                  </span>
                </span>
                <span
                  className={
                    isAvailable
                      ? "status-label status-available"
                      : "status-label status-unavailable"
                  }
                >
                  {isAvailable ? (
                    <CheckCircle size={14} weight="duotone" aria-hidden="true" />
                  ) : (
                    <WarningCircle size={14} weight="duotone" aria-hidden="true" />
                  )}
                  <span>{isAvailable ? "Tersedia" : "Stok habis"}</span>
                </span>
              </div>

              <div className="species-detail-title-row">
                <div>
                  <h3 id="selected-species-title">{product.name}</h3>
                  {product.scientific_name && (
                    <p className="scientific-name species-detail-latin">
                      {product.scientific_name}
                    </p>
                  )}
                </div>
                <p className="species-detail-price">
                  {formatRupiah(product.price_rupiah)}
                </p>
              </div>

              <p className="species-detail-desc">
                {withoutTrailingPeriod(product.description)}
              </p>

              {selectedEntry.careWarning && (
                <div
                  className={`species-warning-box is-${selectedEntry.cautionLevel}`}
                  role="note"
                >
                  <WarningCircle size={19} weight="duotone" aria-hidden="true" />
                  <div>
                    <strong>
                      {selectedEntry.cautionLevel === "high"
                        ? "Peringatan keamanan & pemeliharaan khusus"
                        : "Catatan ukuran & kesiapan ruang"}
                    </strong>
                    <p>{withoutTrailingPeriod(selectedEntry.careWarning)}</p>
                  </div>
                </div>
              )}

              <dl className="species-traits">
                <div>
                  <dt>
                    <Ruler size={16} weight="duotone" aria-hidden="true" />
                    <span>Ukuran &amp; pertumbuhan</span>
                  </dt>
                  <dd>
                    {product.size_note ? `${product.size_note}. ` : ""}
                    {selectedEntry.adultSizeNote}
                  </dd>
                </div>
                <div>
                  <dt>
                    <BowlFood size={16} weight="duotone" aria-hidden="true" />
                    <span>Pola makan</span>
                  </dt>
                  <dd>{selectedEntry.dietSummary}</dd>
                </div>
                <div>
                  <dt>
                    {habitat === "land" ? (
                      <Leaf size={16} weight="duotone" aria-hidden="true" />
                    ) : (
                      <Drop size={16} weight="duotone" aria-hidden="true" />
                    )}
                    <span>Kebutuhan habitat</span>
                  </dt>
                  <dd>{selectedEntry.enclosureSummary}</dd>
                </div>
              </dl>

              <div className="species-detail-actions">
                <Link
                  href={`/produk/${product.slug}`}
                  className="btn btn-primary"
                >
                  <span>Lihat detail &amp; pesan</span>
                  <ArrowRight size={17} weight="regular" aria-hidden="true" />
                </Link>
                <Link
                  href={`/desain-kandang?jenis=${product.slug}`}
                  className="btn btn-secondary"
                >
                  <Compass size={17} weight="duotone" aria-hidden="true" />
                  <span>Desain kandangnya</span>
                </Link>
                <Link
                  href={`/panduan#${product.guide_key || "kenali-jenis"}`}
                  className="btn btn-secondary"
                >
                  <BookOpenText size={17} weight="regular" aria-hidden="true" />
                  <span>Panduan</span>
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
