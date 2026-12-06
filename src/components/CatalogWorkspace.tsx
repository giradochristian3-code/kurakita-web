"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CatalogSection } from "@/components/CatalogSection";
import {
  ArrowRight,
  BookOpenText,
  BowlFood,
  Drop,
  HandSoap,
  Wrench,
} from "@/components/Icons";
import { ProductManager } from "@/components/ProductManager";
import type { Product } from "@/lib/types";

interface CatalogWorkspaceProps {
  initialProducts: Product[];
  initialDbError: string | null;
}

const HOME_GUIDE_LINKS = [
  {
    href: "/panduan#habitat",
    title: "Habitat dan ruang gerak",
    desc: "Menyiapkan area renang, bidang kering, dan keamanan kandang sesuai jenis.",
    icon: "habitat" as const,
  },
  {
    href: "/panduan#pakan",
    title: "Pakan menurut spesies dan usia",
    desc: "Memilih jenis pakan dan porsi yang cocok untuk kura-kura muda hingga dewasa.",
    icon: "pakan" as const,
  },
  {
    href: "/panduan#kebersihan",
    title: "Kebersihan air dan penanganan",
    desc: "Menjaga kualitas air tetap jernih serta cuci tangan setelah kontak reptil.",
    icon: "kebersihan" as const,
  },
  {
    href: "/panduan#perlengkapan",
    title: "Fungsi perlengkapan akuarium",
    desc: "Panduan singkat memilih filter, platform berjemur, lampu UVB, pemanas, dan termometer.",
    icon: "perlengkapan" as const,
  },
];

function renderGuideIcon(kind: (typeof HOME_GUIDE_LINKS)[number]["icon"]) {
  const props = {
    size: 22,
    weight: "duotone" as const,
    className: "canopy-index-icon",
    "aria-hidden": true as const,
  };
  switch (kind) {
    case "habitat":
      return <Drop {...props} />;
    case "pakan":
      return <BowlFood {...props} />;
    case "kebersihan":
      return <HandSoap {...props} />;
    case "perlengkapan":
      return <Wrench {...props} />;
  }
}

export function CatalogWorkspace({
  initialProducts,
  initialDbError,
}: CatalogWorkspaceProps) {
  const router = useRouter();
  const [optimisticMap, setOptimisticMap] = useState<Record<string, Product>>(
    {}
  );
  const [createdOrder, setCreatedOrder] = useState<string[]>([]);
  const [clearedError, setClearedError] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);

  const products = useMemo(() => {
    const byId = new Map<string, Product>();
    for (const id of createdOrder) {
      const created = optimisticMap[id];
      if (created) byId.set(id, created);
    }
    for (const item of initialProducts) {
      byId.set(item.id, optimisticMap[item.id] ?? item);
    }
    return Array.from(byId.values());
  }, [initialProducts, optimisticMap, createdOrder]);

  const dbError = clearedError ? null : initialDbError;

  function handleRetry() {
    setClearedError(false);
    router.refresh();
  }

  function handleOpenManager() {
    setManagerOpen(true);
    const target = document.getElementById("kelola-produk");
    target?.scrollIntoView();
  }

  function handleSaved(savedProduct: Product, mode: "create" | "edit") {
    setClearedError(true);
    setOptimisticMap((prev) => ({ ...prev, [savedProduct.id]: savedProduct }));
    if (mode === "create") {
      setCreatedOrder((prev) => [
        savedProduct.id,
        ...prev.filter((id) => id !== savedProduct.id),
      ]);
    }
    router.refresh();
  }

  return (
    <>
      <CatalogSection
        products={products}
        dbError={dbError}
        onRetry={handleRetry}
        onOpenManager={handleOpenManager}
      />

      <section
        className="page-section canopy-band"
        aria-labelledby="guide-strip-heading"
      >
        <div className="container canopy-grid">
          <div className="canopy-intro">
            <div className="canopy-visual">
              <Image
                src="/images/kurakita-guide-banner.jpg"
                alt="Batu sungai, wadah air bersih, lumut air, dan mangkuk keramik untuk perawatan kura-kura"
                width={960}
                height={600}
                sizes="(max-width: 1023px) 100vw, 44vw"
              />
            </div>
            <h2 id="guide-strip-heading">
              Rawat sesuai jenisnya, bukan asal tebak
            </h2>
            <p>
              Setiap jenis kura-kura memiliki kebutuhan ruang, pencahayaan, dan
              pakan yang berbeda. Pelajari panduan perawatan KuraKita sebelum
              menentukan perlengkapan akuarium Anda.
            </p>
            <Link href="/panduan" className="btn btn-outline-light">
              <BookOpenText
                size={18}
                weight="regular"
                className="icon"
                aria-hidden="true"
              />
              <span>Baca seluruh panduan</span>
            </Link>
          </div>

          <ul className="canopy-index">
            {HOME_GUIDE_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <span className="canopy-index-left">
                    {renderGuideIcon(item.icon)}
                    <span>
                      <span className="canopy-index-title">{item.title}</span>
                      <span className="canopy-index-desc">{item.desc}</span>
                    </span>
                  </span>
                  <ArrowRight
                    size={18}
                    weight="regular"
                    className="icon"
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <ProductManager
        products={products}
        isOpen={managerOpen}
        onToggleOpen={() => setManagerOpen((prev) => !prev)}
        onSaved={handleSaved}
      />
    </>
  );
}
