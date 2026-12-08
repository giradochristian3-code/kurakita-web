import Image from "next/image";
import Link from "next/link";
import { CheckCircle } from "@/components/Icons";
import { BUNDLES } from "@/content/bundles";
import { formatRupiah } from "@/lib/validation";

export function StarterPacks() {
  return (
    <section id="paket-panduan" className="page-section package-section" aria-labelledby="package-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <h1 id="package-heading">Paket hemat</h1>
            <p className="section-subcopy">Kura-kura, pakan, dan perlengkapan habitat dalam satu pembelian dengan harga lebih hemat</p>
          </div>
          <p className="result-count">{BUNDLES.length} pilihan paket</p>
        </div>
        <div className="package-grid">
          {BUNDLES.map(bundle => (
            <article key={bundle.product.id} id={bundle.product.id} className="bundle-card">
              <Link href={`/produk/${bundle.product.slug}`} className="bundle-photo" tabIndex={-1} aria-hidden="true">
                <Image src={bundle.product.image_path!} alt="" width={900} height={600} sizes="(max-width: 767px) 100vw, 50vw" />
                <span className="product-badge product-badge-saving">Hemat {formatRupiah(bundle.savings)}</span>
              </Link>
              <div className="bundle-body">
                <h2><Link href={`/produk/${bundle.product.slug}`}>{bundle.product.name}</Link></h2>
                <p>{bundle.habitat === "air" ? "Kura-kura air, akuarium, dan perlengkapan perawatan" : "Kura-kura darat, kandang, dan perlengkapan perawatan"}</p>
                <ul className="bundle-includes">
                  <li><CheckCircle size={18} aria-hidden="true" />1 kura-kura</li>
                  <li><CheckCircle size={18} aria-hidden="true" />Pakan</li>
                  <li><CheckCircle size={18} aria-hidden="true" />{bundle.items.filter(item => item.kind === "equipment").length} perlengkapan habitat</li>
                </ul>
                <div className="bundle-price"><span>Jika dibeli terpisah <s>{formatRupiah(bundle.regularPrice)}</s></span><strong>{formatRupiah(bundle.product.price_rupiah)}</strong></div>
                <Link href={`/produk/${bundle.product.slug}`} className="btn btn-primary">Lihat isi paket</Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
