import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowSquareOut,
  ArrowsClockwise,
  BookOpenText,
  CheckCircle,
  Leaf,
  WarningCircle,
  WhatsappLogo,
  Wrench,
} from "@/components/Icons";
import { ProductImage } from "@/components/ProductImage";
import { ProductSpecifications } from "@/components/ProductSpecifications";
import { getGuideSectionByKey } from "@/content/guides";
import { getWhatsAppNumber } from "@/lib/config";
import { DatabaseConfigError, getProductBySlug } from "@/lib/db";
import { resolveRequestOrigin } from "@/lib/origin";
import type { Product } from "@/lib/types";
import { formatRupiah } from "@/lib/validation";
import { resolveWhatsAppAction } from "@/lib/whatsapp";
import { getBundleBySlug } from "@/content/bundles";
import { getSpeciesBySlug } from "@/content/species";
import { getTurtleHabitat } from "@/lib/filter";
import { withoutTrailingPeriod } from "@/lib/ui-copy";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product =
      getBundleBySlug(slug)?.product ??
      (await getProductBySlug(slug)) ??
      getSpeciesBySlug(slug)?.product;
    if (!product) {
      return { title: "Produk tidak ditemukan" };
    }
    const desc = product.description.slice(0, 155);
    return {
      title: product.name,
      description: desc,
      openGraph: {
        title: `${product.name} | KuraKita`,
        description: desc,
        images: product.image_path ? [product.image_path] : undefined,
      },
    };
  } catch {
    const localSpecies = getSpeciesBySlug(slug)?.product;
    if (localSpecies) {
      const desc = localSpecies.description.slice(0, 155);
      return {
        title: localSpecies.name,
        description: desc,
        openGraph: {
          title: `${localSpecies.name} | KuraKita`,
          description: desc,
          images: localSpecies.image_path ? [localSpecies.image_path] : undefined,
        },
      };
    }
    return { title: "Detail produk" };
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const speciesEntry = getSpeciesBySlug(slug);
  let product: Product | null = null;
  let dbError: string | null = null;

  try {
    product =
      getBundleBySlug(slug)?.product ??
      (await getProductBySlug(slug)) ??
      speciesEntry?.product ??
      null;
  } catch (error) {
    if (speciesEntry) {
      product = speciesEntry.product;
    } else if (error instanceof DatabaseConfigError) {
      dbError =
        "Detail produk sedang dalam penyiapan koneksi. Silakan muat ulang beberapa saat lagi.";
    } else {
      dbError =
        "Detail produk belum dapat dimuat saat ini. Silakan muat ulang halaman untuk mencoba lagi.";
    }
  }

  if (dbError) {
    return (
      <section className="page-section">
        <div className="container">
          <div className="breadcrumb">
            <Link href="/produk">Kembali ke katalog</Link>
          </div>
          <div className="notice-strip" role="alert">
            <div className="notice-strip-text">
              <WarningCircle
                size={22}
                weight="duotone"
                className="icon"
                aria-hidden="true"
              />
              <div>
                <h1>Detail produk tidak dapat dimuat</h1>
                <p>{withoutTrailingPeriod(dbError)}</p>
              </div>
            </div>
            <Link
              href={`/produk/${encodeURIComponent(slug)}`}
              className="btn btn-secondary"
            >
              <ArrowsClockwise
                size={18}
                weight="regular"
                className="icon"
                aria-hidden="true"
              />
              <span>Coba lagi</span>
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!product) {
    notFound();
  }

  const requestHeaders = await headers();
  const origin = resolveRequestOrigin(requestHeaders);
  const productUrl = `${origin}/produk/${product.slug}`;
  const whatsapp = resolveWhatsAppAction({
    phoneNumber: getWhatsAppNumber(),
    product,
    productUrl,
  });

  const bundle = getBundleBySlug(slug);
  const relatedGuide = getGuideSectionByKey(product.guide_key);
  const isAvailable = product.availability === "available";
  const isTurtle = product.category === "turtle";
  const habitat = getTurtleHabitat(product);
  const categoryLabel = habitat === "land" ? "Kura-kura darat" : habitat === "water" ? "Kura-kura air" : isTurtle ? "Kura-kura" : "Perlengkapan";

  return (
    <section className="page-section detail-page">
      <div className="container">
        <nav className="breadcrumb" aria-label="Jejak halaman">
          <Link href="/produk">
            <ArrowLeft
              size={15}
              weight="regular"
              className="icon"
              aria-hidden="true"
            />{" "}
            Katalog
          </Link>
          <span aria-hidden="true">/</span>
          <span>{product.name}</span>
        </nav>

        <div className="detail-layout">
          <div className="detail-media-frame">
            <ProductImage
              src={product.image_path}
              productName={product.name}
              sizes="(max-width: 1023px) 100vw, (max-width: 1248px) 55vw, 690px"
              priority
            />
          </div>

          <div className="detail-info">
            <div className="detail-header-block">
              <div className="product-meta-line">
                <span className="category-label">
                  {isTurtle ? (
                    <Leaf size={16} weight="duotone" className="icon" aria-hidden="true" />
                  ) : (
                    <Wrench size={16} weight="duotone" className="icon" aria-hidden="true" />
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
                      size={15}
                      weight="duotone"
                      className="icon"
                      aria-hidden="true"
                    />
                  ) : (
                    <WarningCircle
                      size={15}
                      weight="duotone"
                      className="icon"
                      aria-hidden="true"
                    />
                  )}
                  <span>{bundle ? "Konfirmasi stok" : isAvailable ? "Tersedia" : "Stok habis"}</span>
                </span>
              </div>

              <h1>{product.name}</h1>
              {bundle && <p className="bundle-original-price">Jika dibeli terpisah <s>{formatRupiah(bundle.regularPrice)}</s></p>}
              <p className="detail-price">{formatRupiah(product.price_rupiah)}</p>
              {bundle && <p className="bundle-saving">Hemat {formatRupiah(bundle.savings)}</p>}
            </div>

            {!isAvailable && (
              <div className="alert alert-neutral" role="note">
                {isTurtle
                  ? "Kura-kura ini sedang tidak tersedia atau sudah terjual"
                  : "Stok perlengkapan ini sedang habis"}
              </div>
            )}

            <p className="detail-description">{withoutTrailingPeriod(product.description)}</p>

            {speciesEntry?.careWarning && (
              <div
                className={`species-warning-box is-${speciesEntry.cautionLevel}`}
                role="note"
              >
                <WarningCircle size={20} weight="duotone" aria-hidden="true" />
                <div>
                  <strong>
                    {speciesEntry.cautionLevel === "high"
                      ? "Peringatan keamanan & pemeliharaan khusus"
                      : "Catatan ukuran & kesiapan ruang"}
                  </strong>
                  <p>{withoutTrailingPeriod(speciesEntry.careWarning)}</p>
                </div>
              </div>
            )}

            {bundle ? (
              <section className="bundle-contents" aria-labelledby="bundle-contents-heading">
                <h2 id="bundle-contents-heading">Isi paket ({bundle.habitat === "darat" ? "Kategori Kura-kura Darat" : "Kategori Kura-kura Air"})</h2>
                <div className="bundle-species-highlight">
                  <strong>Hewan didapat: {bundle.includedSpecies}</strong>
                  <span>{bundle.recommendedSizeNote}</span>
                </div>
                <ul>{bundle.items.map(item => <li key={item.name}><span>{item.name}</span><span>{formatRupiah(item.price)}</span></li>)}</ul>
                <p>Kandang/akuarium dan perlengkapan sudah disesuaikan untuk {bundle.includedSpecies}. Ingin ubah ukuran lahan? Coba <Link href={`/desain-kandang?jenis=${bundle.includedSpeciesSlug}`}>Desain Kandang 2D</Link></p>
              </section>
            ) : (
              <>
                <ProductSpecifications product={product} />
                {speciesEntry && (
                  <div className="spec-block">
                    <h2>Ringkasan perawatan jenis ini</h2>
                    <dl className="spec-list">
                      <div className="spec-row">
                        <dt>Pola makan</dt>
                        <dd>{speciesEntry.dietSummary}</dd>
                      </div>
                      <div className="spec-row">
                        <dt>Kebutuhan habitat</dt>
                        <dd>{speciesEntry.enclosureSummary}</dd>
                      </div>
                      <div className="spec-row">
                        <dt>Ukuran dewasa</dt>
                        <dd>{speciesEntry.adultSizeNote}</dd>
                      </div>
                    </dl>
                  </div>
                )}
              </>
            )}

            <div className="whatsapp-panel">
              {whatsapp.enabled ? (
                <>
                  <a
                    href={whatsapp.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    <WhatsappLogo
                      size={20}
                      weight="duotone"
                      className="icon"
                      aria-hidden="true"
                    />
                    <span>Tanya &amp; pesan via WhatsApp</span>
                    <ArrowSquareOut
                      size={16}
                      weight="regular"
                      className="icon"
                      aria-hidden="true"
                    />
                  </a>
                  <p className="whatsapp-note">
                    Tombol ini membuka WhatsApp dengan pesan siap kirim untuk
                    menanyakan ketersediaan produk langsung kepada KuraKita
                  </p>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled
                  >
                    <WhatsappLogo
                      size={20}
                      weight="regular"
                      className="icon"
                      aria-hidden="true"
                    />
                    <span>Pemesanan WhatsApp belum aktif</span>
                  </button>
                  <p className="field-error" role="note">
                    {withoutTrailingPeriod(whatsapp.reason)}
                  </p>
                </>
              )}
            </div>

            <div className="spec-block buyer-info-block">
              <h2>Info pemesanan &amp; pengiriman</h2>
              <ul className="buyer-info-list">
                <li>
                  <CheckCircle size={16} weight="duotone" aria-hidden="true" />
                  <span>
                    <strong>Konfirmasi stok &amp; foto terbaru:</strong>{" "}
                    {isTurtle
                      ? "Sebelum transaksi, KuraKita mengirimkan foto atau video individu kura-kura terbaru lewat WhatsApp"
                      : "Stok dan kecocokan ukuran alat dengan kandang atau akuarium dikonfirmasi terlebih dahulu lewat WhatsApp"}
                  </span>
                </li>
                <li>
                  <CheckCircle size={16} weight="duotone" aria-hidden="true" />
                  <span>
                    <strong>Pengiriman aman:</strong>{" "}
                    {isTurtle
                      ? "Hewan hidup dikirim memakai kurir instan atau layanan khusus pengiriman hewan (bukan paket ekspedisi reguler) dan jadwalnya disepakati bersama"
                      : "Perlengkapan dikirim dengan kemasan pelindung melalui ekspedisi standar atau kurir instan sesuai lokasi Anda"}
                  </span>
                </li>
                <li>
                  <CheckCircle size={16} weight="duotone" aria-hidden="true" />
                  <span>
                    <strong>Cek kesiapan ruang:</strong>{" "}
                    Pastikan ukuran kandang atau akuarium sudah sesuai lewat{" "}
                    <Link
                      href={
                        speciesEntry
                          ? `/desain-kandang?jenis=${speciesEntry.product.slug}`
                          : "/desain-kandang"
                      }
                    >
                      Desain Kandang 2D
                    </Link>{" "}
                    sebelum hewan tiba
                  </span>
                </li>
              </ul>
            </div>

            <div className="spec-block related-guide">
              <h2>Panduan terkait</h2>
              {relatedGuide ? (
                <>
                  <p>{withoutTrailingPeriod(relatedGuide.summary)}</p>
                  <Link
                    href={`/panduan#${relatedGuide.key}`}
                    className="text-action-link"
                  >
                    <BookOpenText
                      size={18}
                      weight="regular"
                      className="icon"
                      aria-hidden="true"
                    />
                    <span>Baca panduan: {relatedGuide.title}</span>
                  </Link>
                </>
              ) : (
                <>
                  <p>
                    Pelajari panduan perawatan umum kura-kura dan fungsi
                    perlengkapan sebelum menyiapkan kandang
                  </p>
                  <Link href="/panduan" className="text-action-link">
                    <BookOpenText
                      size={18}
                      weight="regular"
                      className="icon"
                      aria-hidden="true"
                    />
                    <span>Buka halaman panduan</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      {whatsapp.enabled && (
        <aside className="mobile-buy-bar" aria-label="Pemesanan produk">
          <strong>{formatRupiah(product.price_rupiah)}</strong>
          <a href={whatsapp.href} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
            <WhatsappLogo size={20} aria-hidden="true" />
            <span>Tanya via WhatsApp</span>
          </a>
        </aside>
      )}
    </section>
  );
}
