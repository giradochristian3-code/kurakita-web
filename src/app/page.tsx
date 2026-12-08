import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "@/components/Icons";
import { HomeShowcase } from "@/components/HomeShowcase";
import { SpeciesExplorer } from "@/components/SpeciesExplorer";
import { listProducts } from "@/lib/db";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; kategori?: string | string[] }>;
}) {
  const params = await searchParams;
  const legacyFilters = new URLSearchParams();
  for (const key of ["q", "kategori"] as const) {
    const value = params[key];
    if (typeof value === "string" && value) legacyFilters.set(key, value);
  }
  if (legacyFilters.size) redirect(`/produk?${legacyFilters}`);

  let products: Product[] = [];
  let catalogUnavailable = false;
  try {
    products = await listProducts();
  } catch {
    catalogUnavailable = true;
  }

  return (
    <>
      <section className="hero-banner" aria-labelledby="home-title">
        <Image
          src="/images/kurakita-hero.webp"
          alt="Akuarium kaca habitat kura-kura air dengan batu berjemur, tanaman air, dan kayu alami"
          fill
          priority
          sizes="100vw"
          className="hero-banner-img"
        />
        <div className="hero-banner-scrim" aria-hidden="true" />
        <div className="container hero-banner-inner">
          <div className="hero-banner-copy">
            <h1 id="home-title">Temukan kura-kura, siapkan rumahnya</h1>
            <p>Kura-kura darat dan air, pakan, serta perlengkapan habitatnya dalam satu tempat</p>
            <div className="hero-banner-actions">
              <Link href="/produk" className="btn btn-hero-light">
                Lihat katalog
              </Link>
              <Link href="/paket" className="hero-banner-link">
                Lihat paket hemat <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <HomeShowcase products={products} catalogUnavailable={catalogUnavailable} />

      <SpeciesExplorer dbProducts={products} />

      <section className="habitat-posters" aria-labelledby="habitat-heading">
        <div className="container">
          <div className="habitat-posters-heading">
            <h2 id="habitat-heading">Pilih habitatnya</h2>
            <p>Mulai dari tempat hidup yang cocok untuk kura-kura pilihanmu</p>
          </div>
          <div className="habitat-poster-grid">
            <Link href="/produk?kategori=land" className="habitat-poster">
              <Image
                src="/images/kurakita-land-category.webp"
                alt="Kura-kura darat di antara tanah dan bebatuan"
                fill
                sizes="(max-width: 1023px) 100vw, 50vw"
              />
              <div className="habitat-poster-scrim" aria-hidden="true" />
              <div className="habitat-poster-caption">
                <h3>Kura-kura darat</h3>
                <p>Paket kura-kura darat, pakan, dan kandang kering</p>
                <span>
                  Lihat kategori <ArrowRight size={16} aria-hidden="true" />
                </span>
              </div>
            </Link>
            <Link href="/produk?kategori=water" className="habitat-poster">
              <Image
                src="/images/products/turtle-aquatic-a.jpg"
                alt="Kura-kura air di atas batu di tepi air"
                fill
                sizes="(max-width: 1023px) 100vw, 50vw"
              />
              <div className="habitat-poster-scrim" aria-hidden="true" />
              <div className="habitat-poster-caption">
                <h3>Kura-kura air</h3>
                <p>Kura-kura air, akuarium, filter, dan lampu UVB</p>
                <span>
                  Lihat kategori <ArrowRight size={16} aria-hidden="true" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section id="paket-panduan" className="guide-split" aria-labelledby="home-guide-heading">
        <div className="container guide-split-inner">
          <div className="guide-split-photo">
            <Image
              src="/images/kurakita-guide-banner.webp"
              alt="Perlengkapan dan elemen alami untuk menyiapkan habitat kura-kura"
              fill
              sizes="(max-width: 1023px) 100vw, 48vw"
            />
          </div>
          <div className="guide-split-copy">
            <h2 id="home-guide-heading">Kenali kebutuhannya sebelum memilih</h2>
            <p>
              Pelajari jenis, habitat, pencahayaan, pakan, dan fungsi perlengkapan dalam 7 topik
              panduan yang bisa dibaca satu per satu sebelum menyiapkan kandang
            </p>
            <Link href="/panduan" className="btn btn-primary">
              Baca panduan perawatan
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
