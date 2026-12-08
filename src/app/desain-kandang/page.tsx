import type { Metadata } from "next";
import { headers } from "next/headers";
import { HabitatPlanner } from "@/components/HabitatPlanner";
import { getWhatsAppNumber } from "@/lib/config";
import { listProducts } from "@/lib/db";
import { resolveRequestOrigin } from "@/lib/origin";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Desain Kandang Interaktif",
  description:
    "Rancang tata letak kandang kura-kura darat dan air sesuai panjang serta lebar lahanmu, lengkap dengan rekomendasi perlengkapan dan estimasi biaya.",
};

export default async function DesainKandangPage({
  searchParams,
}: {
  searchParams: Promise<{ jenis?: string | string[] }>;
}) {
  const params = await searchParams;
  const initialSpeciesSlug =
    typeof params.jenis === "string" ? params.jenis : undefined;

  let dbProducts: Product[] = [];
  try {
    dbProducts = await listProducts();
  } catch {
    dbProducts = [];
  }

  const requestHeaders = await headers();
  const origin = resolveRequestOrigin(requestHeaders);
  const whatsappNumber = getWhatsAppNumber();

  return (
    <HabitatPlanner
      dbProducts={dbProducts}
      whatsappNumber={whatsappNumber}
      origin={origin}
      initialSpeciesSlug={initialSpeciesSlug}
    />
  );
}
