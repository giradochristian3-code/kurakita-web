import { VALID_GUIDE_KEYS } from "@/content/guides";
import type {
  ProductAvailability,
  ProductCategory,
  ProductWritePayload,
} from "@/lib/types";

export const MAX_PRICE_RUPIAH = 1_000_000_000;

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.trunc(amount) : 0;
  return `Rp ${new Intl.NumberFormat("id-ID").format(safe)}`;
}

export function slugifyProductName(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);

  return base || "produk";
}

function readTrimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function readOptionalString(value: unknown): string | null {
  const trimmed = readTrimmedString(value);
  return trimmed.length > 0 ? trimmed : null;
}

export function validateImagePath(
  rawValue: string | null,
  allowedHosts: string[]
): { ok: true; value: string | null } | { ok: false; error: string } {
  if (!rawValue) {
    return { ok: true, value: null };
  }

  if (rawValue.length > 500) {
    return { ok: false, error: "Path atau URL foto maksimal 500 karakter." };
  }

  // Allow local public assets under /images/ without path traversal.
  if (rawValue.startsWith("/images/")) {
    if (rawValue.includes("..") || rawValue.includes("\\") || /\s/.test(rawValue)) {
      return { ok: false, error: "Path foto lokal tidak valid." };
    }
    return { ok: true, value: rawValue };
  }

  let parsed: URL;
  try {
    parsed = new URL(rawValue);
  } catch {
    return {
      ok: false,
      error: "Foto harus berupa path lokal /images/... atau URL HTTPS yang diizinkan.",
    };
  }

  if (parsed.protocol !== "https:") {
    return { ok: false, error: "URL foto eksternal harus menggunakan HTTPS." };
  }

  const host = parsed.hostname.toLowerCase();
  if (allowedHosts.length === 0 || !allowedHosts.includes(host)) {
    return {
      ok: false,
      error:
        "Host URL foto tidak ada dalam daftar ALLOWED_IMAGE_HOSTS. Gunakan path lokal /images/... atau kosongkan.",
    };
  }

  return { ok: true, value: parsed.toString() };
}

export type ValidationResult =
  | { ok: true; data: ProductWritePayload }
  | { ok: false; message: string; errors: Record<string, string> };

export function validateProductInput(
  raw: unknown,
  allowedImageHosts: string[] = []
): ValidationResult {
  if (!raw || typeof raw !== "object") {
    return {
      ok: false,
      message: "Data produk tidak valid.",
      errors: { form: "Format payload produk tidak dikenali." },
    };
  }

  const input = raw as Record<string, unknown>;
  const errors: Record<string, string> = {};

  const name = readTrimmedString(input.name);
  if (name.length < 3 || name.length > 120) {
    errors.name = "Nama produk harus terdiri dari 3 hingga 120 karakter.";
  }

  const categoryRaw = readTrimmedString(input.category);
  if (categoryRaw !== "turtle" && categoryRaw !== "equipment") {
    errors.category = "Kategori harus dipilih: Kura-kura atau Perlengkapan.";
  }
  const category = categoryRaw as ProductCategory;

  const rawPrice = input.price_rupiah;
  let priceRupiah = NaN;
  if (typeof rawPrice === "number") {
    priceRupiah = rawPrice;
  } else if (typeof rawPrice === "string" && rawPrice.trim() !== "") {
    if (/^\d+$/.test(rawPrice.trim())) {
      priceRupiah = Number(rawPrice.trim());
    }
  }
  if (
    !Number.isInteger(priceRupiah) ||
    priceRupiah <= 0 ||
    priceRupiah > MAX_PRICE_RUPIAH
  ) {
    errors.price_rupiah =
      "Harga harus berupa bilangan bulat rupiah lebih dari 0 dan maksimal 1.000.000.000.";
  }

  const description = readTrimmedString(input.description);
  if (description.length < 10 || description.length > 3000) {
    errors.description = "Deskripsi harus terdiri dari 10 hingga 3000 karakter.";
  }

  const availabilityRaw = readTrimmedString(input.availability || "available");
  if (availabilityRaw !== "available" && availabilityRaw !== "unavailable") {
    errors.availability = "Status ketersediaan harus Tersedia atau Tidak tersedia.";
  }
  const availability = availabilityRaw as ProductAvailability;

  const imageCheck = validateImagePath(
    readOptionalString(input.image_path),
    allowedImageHosts
  );
  if (!imageCheck.ok) {
    errors.image_path = imageCheck.error;
  }

  const guideKey = readOptionalString(input.guide_key);
  if (guideKey && !VALID_GUIDE_KEYS.has(guideKey)) {
    errors.guide_key = "Tautan panduan tidak cocok dengan bagian panduan yang tersedia.";
  }

  let speciesName: string | null = null;
  let scientificName: string | null = null;
  let sizeNote: string | null = null;
  let originNote: string | null = null;
  let functionText: string | null = null;
  let usageText: string | null = null;
  let compatibilityNote: string | null = null;

  if (categoryRaw === "turtle") {
    speciesName = readOptionalString(input.species_name);
    scientificName = readOptionalString(input.scientific_name);
    sizeNote = readOptionalString(input.size_note);
    originNote = readOptionalString(input.origin_note);

    if (speciesName && speciesName.length > 120) {
      errors.species_name = "Nama jenis maksimal 120 karakter.";
    }
    if (scientificName && scientificName.length > 120) {
      errors.scientific_name = "Nama ilmiah maksimal 120 karakter.";
    }
    if (sizeNote && sizeNote.length > 160) {
      errors.size_note = "Catatan ukuran maksimal 160 karakter.";
    }
    if (originNote && originNote.length > 240) {
      errors.origin_note = "Catatan asal maksimal 240 karakter.";
    }
  } else if (categoryRaw === "equipment") {
    functionText = readOptionalString(input.function_text);
    usageText = readOptionalString(input.usage_text);
    compatibilityNote = readOptionalString(input.compatibility_note);

    if (!functionText || functionText.length < 5 || functionText.length > 500) {
      errors.function_text =
        "Fungsi perlengkapan wajib diisi (5 hingga 500 karakter).";
    }
    if (!usageText || usageText.length < 5 || usageText.length > 800) {
      errors.usage_text =
        "Cara pakai perlengkapan wajib diisi (5 hingga 800 karakter).";
    }
    if (
      !compatibilityNote ||
      compatibilityNote.length < 5 ||
      compatibilityNote.length > 500
    ) {
      errors.compatibility_note =
        "Kecocokan dan batas penggunaan wajib diisi (5 hingga 500 karakter).";
    }
  }

  const isDemo = typeof input.is_demo === "boolean" ? input.is_demo : true;

  if (Object.keys(errors).length > 0) {
    return {
      ok: false,
      message: "Periksa kembali kolom formulir yang masih salah.",
      errors,
    };
  }

  return {
    ok: true,
    data: {
      name,
      category,
      price_rupiah: priceRupiah,
      description,
      image_path: imageCheck.ok ? imageCheck.value : null,
      availability,
      species_name: speciesName,
      scientific_name: scientificName,
      size_note: sizeNote,
      origin_note: originNote,
      function_text: functionText,
      usage_text: usageText,
      compatibility_note: compatibilityNote,
      guide_key: guideKey,
      is_demo: isDemo,
    },
  };
}
