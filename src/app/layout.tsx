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
  title: {
    default: "KuraKita | Kura-kura Darat, Air, dan Perlengkapan Habitat",
    template: "%s | KuraKita",
  },
  description:
    "Katalog kura-kura air dan perlengkapan habitat, disertai panduan menyiapkan perawatan kura-kura darat maupun air. Tanyakan produk melalui WhatsApp.",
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
