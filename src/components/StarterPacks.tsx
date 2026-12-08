"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CheckCircle, Compass, Drop, Info, Leaf } from "@/components/Icons";
import { BUNDLES, type ProductBundle } from "@/content/bundles";
import { formatRupiah } from "@/lib/validation";

function BundleCard({ bundle }: { bundle: ProductBundle }) {
  return (
    <article id={bundle.product.id} className="bundle-card">
      <Link
        href={`/produk/${bundle.product.slug}`}
        className="bundle-photo"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={bundle.product.image_path!}
          alt=""
          width={900}
          height={600}
          sizes="(max-width: 767px) 100vw, 50vw"
        />
        <span className="product-badge product-badge-saving">
          Hemat {formatRupiah(bundle.savings)}
        </span>
      </Link>
      <div className="bundle-body">
        <div className="bundle-meta-row">
          <span className="species-habitat-pill">
            {bundle.habitat === "darat" ? (
              <Leaf size={14} weight="duotone" aria-hidden="true" />
            ) : (
              <Drop size={14} weight="duotone" aria-hidden="true" />
            )}
            <span>
              {bundle.habitat === "darat"
                ? "Paket Kura-kura Darat"
                : "Paket Kura-kura Air"}
            </span>
          </span>
        </div>
        <h2>
          <Link href={`/produk/${bundle.product.slug}`}>
            {bundle.product.name}
          </Link>
        </h2>
        <div className="bundle-species-highlight">
          <strong>Hewan didapat: {bundle.includedSpecies}</strong>
          <span>{bundle.recommendedSizeNote}</span>
        </div>
        <ul className="bundle-includes">
          <li>
            <CheckCircle size={18} aria-hidden="true" />
            <span>{bundle.enclosureSpec}</span>
          </li>
          <li>
            <CheckCircle size={18} aria-hidden="true" />
            <span>Pakan awal sesuai jenis</span>
          </li>
          <li>
            <CheckCircle size={18} aria-hidden="true" />
            <span>
              {bundle.items.filter((item) => item.kind === "equipment").length - 1}{" "}
              perlengkapan pendukung (lampu, termometer, dll.)
            </span>
          </li>
        </ul>
        <div className="bundle-price">
          <span>
            Jika dibeli terpisah <s>{formatRupiah(bundle.regularPrice)}</s>
          </span>
          <strong>{formatRupiah(bundle.product.price_rupiah)}</strong>
        </div>
        <div className="bundle-card-actions">
          <Link href={`/produk/${bundle.product.slug}`} className="btn btn-primary">
            Lihat rincian isi paket
          </Link>
          <Link
            href={`/desain-kandang?jenis=${bundle.includedSpeciesSlug}`}
            className="btn btn-secondary"
          >
            <Compass size={16} weight="duotone" aria-hidden="true" />
            <span>Desain kandang</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

export function StarterPacks() {
  const [filter, setFilter] = useState<"all" | "darat" | "air">("all");

  const landBundles = BUNDLES.filter((bundle) => bundle.habitat === "darat");
  const waterBundles = BUNDLES.filter((bundle) => bundle.habitat === "air");

  return (
    <section
      id="paket-panduan"
      className="page-section package-section"
      aria-labelledby="package-heading"
    >
      <div className="container">
        <div className="section-header">
          <div>
            <h1 id="package-heading">Paket hemat siap pelihara</h1>
            <p className="section-subcopy">
              Setiap paket mencantumkan jenis kura-kura spesifik, kandang atau akuarium
              indoor, pakan awal, serta perlengkapan pendukungnya dengan harga lebih hemat
            </p>
          </div>
          <div
            className="species-habitat-tabs"
            role="tablist"
            aria-label="Filter kategori paket hemat"
          >
            <button
              type="button"
              role="tab"
              aria-selected={filter === "all"}
              className="species-habitat-tab"
              onClick={() => setFilter("all")}
            >
              <span>Semua ({BUNDLES.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === "darat"}
              className="species-habitat-tab"
              onClick={() => setFilter("darat")}
            >
              <Leaf size={16} weight="duotone" aria-hidden="true" />
              <span>Kura-kura darat ({landBundles.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={filter === "air"}
              className="species-habitat-tab"
              onClick={() => setFilter("air")}
            >
              <Drop size={16} weight="duotone" aria-hidden="true" />
              <span>Kura-kura air ({waterBundles.length})</span>
            </button>
          </div>
        </div>

        {(filter === "all" || filter === "darat") && (
          <div className="bundle-category-group">
            <div className="bundle-category-heading">
              <h2>
                <Leaf size={20} weight="duotone" aria-hidden="true" />
                <span>Paket Kura-kura Darat (Kandang Meja Indoor)</span>
              </h2>
              <p>
                Sudah termasuk kura-kura darat pilihan, kandang meja kayu indoor 100 x 60
                cm, lampu UVB, pemanas, dan tempat berlindung
              </p>
            </div>
            <div className="package-grid">
              {landBundles.map((bundle) => (
                <BundleCard key={bundle.product.id} bundle={bundle} />
              ))}
            </div>
          </div>
        )}

        {(filter === "all" || filter === "air") && (
          <div className="bundle-category-group">
            <div className="bundle-category-heading">
              <h2>
                <Drop size={20} weight="duotone" aria-hidden="true" />
                <span>Paket Kura-kura Air (Akuarium Kaca Indoor)</span>
              </h2>
              <p>
                Sudah termasuk kura-kura air pilihan, akuarium kaca indoor 80 x 40 x 40
                cm, filter air, platform berjemur, lampu UVB, dan pemanas
              </p>
            </div>
            <div className="package-grid">
              {waterBundles.map((bundle) => (
                <BundleCard key={bundle.product.id} bundle={bundle} />
              ))}
            </div>
          </div>
        )}

        <div className="bundle-custom-note" role="note">
          <Info size={20} weight="duotone" aria-hidden="true" />
          <div>
            <strong>Ingin jenis khusus seperti Aldabra, CST, atau AST?</strong>
            <p>
              Spesies berukuran raksasa (Aldabra) maupun berisiko gigitan tinggi (CST &amp;
              AST) tidak dimasukkan ke paket pemula karena memerlukan ukuran kandang/kolam
              serta penanganan khusus. Gunakan halaman{" "}
              <Link href="/desain-kandang">Desain Kandang</Link> untuk menghitung kebutuhan
              lahannya sesuai ukuran kura-kura.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
