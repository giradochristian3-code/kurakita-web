import type { Metadata } from "next";
import { CatalogWorkspace } from "@/components/CatalogWorkspace";
import { BUNDLES } from "@/content/bundles";
import { SPECIES_CATALOG } from "@/content/species";
import { listProducts } from "@/lib/db";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Katalog",
  description:
    "Katalog kura-kura darat, kura-kura air berbagai jenis, pakan, perlengkapan habitat, dan paket hemat KuraKita.",
};

export default async function CatalogPage() {
  let dbProducts: Product[] = [];
  let dbError: string | null = null;
  try {
    dbProducts = await listProducts();
  } catch {
    dbError =
      "Koneksi database belum aktif. Menampilkan daftar jenis kura-kura dan paket lokal; perlengkapan satuan akan muncul setelah database terhubung";
  }

  const existingSlugs = new Set(dbProducts.map((item) => item.slug));
  const localSpecies = SPECIES_CATALOG.map((entry) => entry.product).filter(
    (product) => !existingSlugs.has(product.slug)
  );
  const bundles = BUNDLES.map((bundle) => bundle.product);
  const products = [...dbProducts, ...localSpecies, ...bundles];

  return <CatalogWorkspace initialProducts={products} initialDbError={dbError} />;
}
