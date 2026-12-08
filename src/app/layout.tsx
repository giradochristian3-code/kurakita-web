import type { Metadata } from "next";
import { Bricolage_Grotesque, Source_Sans_3, Source_Serif_4 } from "next/font/google";
import { SiteChrome } from "@/components/SiteChrome";
import { getStudentIdentity } from "@/lib/config";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["italic"],
  variable: "--font-latin",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kurakita-web.vercel.app"),
  title: {
    default: "KuraKita | Kura-kura Darat, Air, dan Perlengkapan Habitat",
    template: "%s | KuraKita",
  },
  description:
    "Katalog 12 jenis kura-kura darat dan air, paket hemat, perancang kandang 3D, perlengkapan habitat, serta panduan perawatan. Konsultasi dan pemesanan langsung lewat WhatsApp.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "KuraKita",
    title: "KuraKita | Kura-kura Darat, Air, dan Perlengkapan Habitat",
    description:
      "Pilih 12 jenis kura-kura darat & air, rancang ukuran kandang 3D sesuai lahanmu, dan pesan perlengkapan habitat langsung lewat WhatsApp.",
  },
  twitter: {
    card: "summary_large_image",
    title: "KuraKita | Kura-kura Darat, Air, dan Perlengkapan Habitat",
    description:
      "Katalog kura-kura darat & air, desain kandang 3D, paket hemat, dan panduan perawatan.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const identity = getStudentIdentity();

  return (
    <html
      lang="id"
      className={`${bricolage.variable} ${sourceSans.variable} ${sourceSerif.variable}`}
    >
      <body>
        <SiteChrome identity={identity}>{children}</SiteChrome>
      </body>
    </html>
  );
}
