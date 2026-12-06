import Image from "next/image";
import Link from "next/link";
import { CatalogWorkspace } from "@/components/CatalogWorkspace";
import { ArrowRight, BookOpenText } from "@/components/Icons";
import { DatabaseConfigError, listProducts } from "@/lib/db";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let products: Product[] = [];
  let dbError: string | null = null;

  try {
    products = await listProducts();
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
      dbError =
        "Katalog produk sedang dalam penyiapan koneksi. Muat ulang halaman beberapa saat lagi.";
    } else {
      dbError =
        "Katalog belum dapat dimuat saat ini. Silakan muat ulang halaman untuk mencoba lagi.";
    }
  }

  return (
    <>
      <section className="hero-stage" aria-labelledby="home-title">
        <Image
          src="/images/kurakita-hero.jpg"
          alt="Habitat akuarium kura-kura air jernih dengan batu sungai, kayu apung, lumut air, dan bidang berjemur"
          fill
          priority
          sizes="100vw"
          className="hero-backdrop"
        />
        <div className="hero-scrim" aria-hidden="true" />

        <div className="container">
          <div className="hero-content">
            <h1 id="home-title">
              Kura-kura sehat &amp; perlengkapan habitat yang tepat.
            </h1>
            <p className="hero-lead">
              Temukan kura-kura air pilihan bersama filter, lampu UVB, area
              berjemur, dan pakan harian lengkap dengan panduan perawatan
              berdasarkan spesiesnya.
            </p>

            <div className="hero-actions">
              <a href="#daftar-produk" className="btn btn-light">
                <span>Lihat katalog</span>
                <ArrowRight
                  size={18}
                  weight="regular"
                  className="icon"
                  aria-hidden="true"
                />
              </a>
              <Link href="/panduan" className="btn btn-outline-light">
                <BookOpenText
                  size={18}
                  weight="regular"
                  className="icon"
                  aria-hidden="true"
                />
                <span>Panduan perawatan</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        className="collections-band"
        aria-label="Kategori produk KuraKita"
      >
        <div className="container collections-grid">
          <article className="collection-plate">
            <div className="collection-photo">
              <Image
                src="/images/products/turtle-aquatic-a.jpg"
                alt="Kura-kura air berjemur di atas batu sungai di tepi air jernih"
                width={960}
                height={600}
                sizes="(max-width: 639px) 100vw, 48vw"
              />
            </div>
            <div className="collection-meta">
              <h2>Kura-kura Air</h2>
              <a href="#daftar-produk" className="text-action-link">
                <span>Lihat koleksi</span>
                <ArrowRight size={16} weight="regular" className="icon" aria-hidden="true" />
              </a>
            </div>
            <p>
              Dilengkapi catatan ukuran, status ketersediaan terbaru, dan
              tautan langsung ke panduan habitat sebelum Anda memelihara.
            </p>
          </article>

          <article className="collection-plate">
            <div className="collection-photo">
              <Image
                src="/images/products/equip-water-filter.jpg"
                alt="Filter air akuarium berwarna hitam matte di atas batu kapur hangat"
                width={960}
                height={600}
                sizes="(max-width: 639px) 100vw, 48vw"
              />
            </div>
            <div className="collection-meta">
              <h2>Perlengkapan Habitat</h2>
              <a href="#daftar-produk" className="text-action-link">
                <span>Lihat perlengkapan</span>
                <ArrowRight size={16} weight="regular" className="icon" aria-hidden="true" />
              </a>
            </div>
            <p>
              Filter air, platform berjemur, lampu UVB, pemanas, termometer,
              dan pakan dengan penjelasan fungsi serta cara pakai yang jelas.
            </p>
          </article>
        </div>
      </section>

      <CatalogWorkspace
        initialProducts={products}
        initialDbError={dbError}
      />
    </>
  );
}
