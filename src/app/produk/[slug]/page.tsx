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
import { getGuideSectionByKey } from "@/content/guides";
import { getWhatsAppNumber } from "@/lib/config";
import { DatabaseConfigError, getProductBySlug } from "@/lib/db";
import { resolveRequestOrigin } from "@/lib/origin";
import type { Product } from "@/lib/types";
import { formatRupiah } from "@/lib/validation";
import { resolveWhatsAppAction } from "@/lib/whatsapp";

export const dynamic = "force-dynamic";

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await getProductBySlug(slug);
    if (!product) {
      return { title: "Produk tidak ditemukan" };
    }
    return {
      title: product.name,
      description: product.description.slice(0, 155),
    };
  } catch {
    return { title: "Detail produk" };
  }
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;

  let product: Product | null = null;
  let dbError: string | null = null;

  try {
    product = await getProductBySlug(slug);
  } catch (error) {
    if (error instanceof DatabaseConfigError) {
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
            <Link href="/">Kembali ke katalog</Link>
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
                <p>{dbError}</p>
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

  const relatedGuide = getGuideSectionByKey(product.guide_key);
  const isAvailable = product.availability === "available";
  const isTurtle = product.category === "turtle";
  const categoryLabel = isTurtle ? "Kura-kura" : "Perlengkapan";

  return (
    <section className="page-section">
      <div className="container">
        <nav className="breadcrumb" aria-label="Jejak halaman">
          <Link href="/">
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
                  <span>{isAvailable ? "Tersedia" : "Stok habis"}</span>
                </span>
              </div>

              <h1>{product.name}</h1>
              <p className="detail-price">{formatRupiah(product.price_rupiah)}</p>
            </div>

            {!isAvailable && (
              <div className="alert alert-neutral" role="note">
                {isTurtle
                  ? "Kura-kura ini sedang tidak tersedia atau sudah terjual."
                  : "Stok perlengkapan ini sedang habis."}
              </div>
            )}

            <p className="detail-description">{product.description}</p>

            {isTurtle ? (
              <div className="spec-block">
                <h2>Informasi kura-kura</h2>
                <dl className="spec-list">
                  <div className="spec-row">
                    <dt>Nama jenis</dt>
                    <dd>{product.species_name || "Belum dicantumkan"}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Nama ilmiah</dt>
                    <dd>
                      {product.scientific_name ? (
                        <span className="scientific-name">
                          {product.scientific_name}
                        </span>
                      ) : (
                        "Belum dicantumkan"
                      )}
                    </dd>
                  </div>
                  <div className="spec-row">
                    <dt>Ukuran</dt>
                    <dd>{product.size_note || "Belum dicantumkan"}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Asal</dt>
                    <dd>{product.origin_note || "Belum dicantumkan"}</dd>
                  </div>
                </dl>
              </div>
            ) : (
              <div className="spec-block">
                <h2>Fungsi dan penggunaan</h2>
                <dl className="spec-list">
                  <div className="spec-row">
                    <dt>Fungsi</dt>
                    <dd>{product.function_text || "Belum dicantumkan"}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Cara pakai</dt>
                    <dd>{product.usage_text || "Belum dicantumkan"}</dd>
                  </div>
                  <div className="spec-row">
                    <dt>Kecocokan &amp; batas pakai</dt>
                    <dd>{product.compatibility_note || "Belum dicantumkan"}</dd>
                  </div>
                </dl>
              </div>
            )}

            <div className="whatsapp-panel">
              {whatsapp.enabled ? (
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
                    {whatsapp.reason}
                  </p>
                </>
              )}
              <p className="whatsapp-note">
                Tombol ini membuka WhatsApp dengan pesan siap kirim untuk
                menanyakan ketersediaan produk langsung kepada KuraKita.
              </p>
            </div>

            <div className="spec-block">
              <h2>Panduan terkait</h2>
              {relatedGuide ? (
                <>
                  <p>{relatedGuide.summary}</p>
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
                    perlengkapan sebelum menyiapkan kandang.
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
    </section>
  );
}
