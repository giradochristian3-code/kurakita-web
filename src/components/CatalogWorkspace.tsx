"use client";

import { useRouter } from "next/navigation";
import { Suspense } from "react";
import { CatalogSection } from "@/components/CatalogSection";
import type { Product } from "@/lib/types";

export function CatalogWorkspace({
  initialProducts,
  initialDbError,
}: {
  initialProducts: Product[];
  initialDbError: string | null;
}) {
  const router = useRouter();

  return (
    <Suspense fallback={<div className="container page-section" role="status">Memuat katalog KuraKita</div>}>
      <CatalogSection
        products={initialProducts}
        dbError={initialDbError}
        onRetry={() => router.refresh()}
      />
    </Suspense>
  );
}
