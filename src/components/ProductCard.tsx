import Link from "next/link";
import { CheckCircle, Leaf, Wrench } from "@/components/Icons";
import { ProductImage } from "@/components/ProductImage";
import { getTurtleHabitat } from "@/lib/filter";
import type { Product } from "@/lib/types";
import { formatRupiah } from "@/lib/validation";
import { getBundleBySlug } from "@/content/bundles";

export function ProductCard({ product }: { product: Product }) {
  const available = product.availability === "available";
  const habitat = getTurtleHabitat(product);
  const bundle = getBundleBySlug(product.slug);
  const category = bundle ? "Paket hemat" : product.category === "equipment" ? "Perlengkapan" : habitat === "land" ? "Kura-kura darat" : habitat === "water" ? "Kura-kura air" : "Kura-kura";
  return (
    <Link href={`/produk/${product.slug}`} className={`product-card${available ? "" : " product-card-unavailable"}`} aria-label={`${product.name}, ${formatRupiah(product.price_rupiah)}, ${available ? "tersedia" : "stok habis"}`}>
      <div className="product-card-photo">
        <ProductImage src={product.image_path} productName={product.name} />
        {!available && <span className="product-badge product-badge-sold">Stok habis</span>}
        {bundle && <span className="product-badge product-badge-saving">Hemat {formatRupiah(bundle.savings)}</span>}
      </div>
      <div className="product-card-body">
        <span className="product-card-category">{product.category === "equipment" ? <Wrench size={14} aria-hidden="true" /> : <Leaf size={14} aria-hidden="true" />}{category}</span>
        <h3 className="product-card-title">{product.name}</h3>
        <div className="product-card-purchase">
          <p className="product-price">{formatRupiah(product.price_rupiah)}</p>
          <span className="product-stock">{available && !bundle && <CheckCircle size={14} aria-hidden="true" />}{bundle ? "Konfirmasi stok" : available ? "Tersedia" : "Belum tersedia"}</span>
        </div>
      </div>
    </Link>
  );
}
