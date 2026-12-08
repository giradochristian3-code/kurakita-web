import type { Metadata } from "next";
import { StarterPacks } from "@/components/StarterPacks";

export const metadata: Metadata = { title: "Paket Hemat", description: "Paket kura-kura darat dan air berisi kura-kura, pakan, dan perlengkapan habitat dalam satu pembelian." };

export default function BundlesPage() {
  return <StarterPacks />;
}
