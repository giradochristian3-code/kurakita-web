import { formatRupiah } from "@/lib/validation";
import type { Product } from "@/lib/types";

const INTERNATIONAL_DIGITS_PATTERN = /^[1-9][0-9]{7,14}$/;

export function isValidWhatsAppNumber(phoneNumber: string): boolean {
  return INTERNATIONAL_DIGITS_PATTERN.test(phoneNumber.trim());
}

export function buildWhatsAppMessage(
  product: Pick<Product, "id" | "name" | "price_rupiah">,
  productUrl: string
): string {
  return [
    "Halo KuraKita, saya ingin menanyakan produk berikut:",
    `Produk: ${product.name}`,
    `Kode: ${product.id}`,
    `Harga: ${formatRupiah(product.price_rupiah)}`,
    `Tautan: ${productUrl}`,
    "Apakah produk ini masih tersedia?",
  ].join("\n");
}

export type WhatsAppActionState =
  | {
      enabled: true;
      href: string;
      message: string;
    }
  | {
      enabled: false;
      reason: string;
    };

export function resolveWhatsAppAction(params: {
  phoneNumber: string;
  product: Pick<Product, "id" | "name" | "price_rupiah" | "availability">;
  productUrl: string;
}): WhatsAppActionState {
  const { phoneNumber, product, productUrl } = params;

  if (product.availability !== "available") {
    return {
      enabled: false,
      reason:
        "Stok produk ini sedang habis sehingga pemesanan lewat WhatsApp tidak aktif.",
    };
  }

  const normalizedPhone = phoneNumber.trim();
  if (!normalizedPhone) {
    return {
      enabled: false,
      reason: "Nomor WhatsApp toko belum tersedia saat ini.",
    };
  }

  if (!isValidWhatsAppNumber(normalizedPhone)) {
    return {
      enabled: false,
      reason:
        "Format nomor WhatsApp toko belum valid. Hubungi pengelola untuk memperbarui nomor.",
    };
  }

  const message = buildWhatsAppMessage(product, productUrl);
  const href = `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;

  return {
    enabled: true,
    href,
    message,
  };
}
