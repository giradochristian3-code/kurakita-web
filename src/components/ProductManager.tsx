"use client";

import { useState, type FormEvent } from "react";
import {
  CheckCircle,
  PencilSimple,
  PlusCircle,
  SlidersHorizontal,
  WarningCircle,
  X,
} from "@/components/Icons";
import { ALL_GUIDE_SECTIONS } from "@/content/guides";
import type {
  Product,
  ProductAvailability,
  ProductCategory,
} from "@/lib/types";
import { formatRupiah } from "@/lib/validation";

interface ProductManagerProps {
  products: Product[];
  isOpen: boolean;
  onToggleOpen: () => void;
  onSaved: (product: Product, mode: "create" | "edit") => void;
}

interface FormState {
  name: string;
  category: ProductCategory;
  price_rupiah: string;
  description: string;
  image_path: string;
  availability: ProductAvailability;
  species_name: string;
  scientific_name: string;
  size_note: string;
  origin_note: string;
  function_text: string;
  usage_text: string;
  compatibility_note: string;
  guide_key: string;
  is_demo: boolean;
}

const EMPTY_FORM: FormState = {
  name: "",
  category: "equipment",
  price_rupiah: "",
  description: "",
  image_path: "",
  availability: "available",
  species_name: "",
  scientific_name: "",
  size_note: "",
  origin_note: "",
  function_text: "",
  usage_text: "",
  compatibility_note: "",
  guide_key: "perlengkapan",
  is_demo: false,
};

function productToFormState(product: Product): FormState {
  return {
    name: product.name,
    category: product.category,
    price_rupiah: String(product.price_rupiah),
    description: product.description,
    image_path: product.image_path ?? "",
    availability: product.availability,
    species_name: product.species_name ?? "",
    scientific_name: product.scientific_name ?? "",
    size_note: product.size_note ?? "",
    origin_note: product.origin_note ?? "",
    function_text: product.function_text ?? "",
    usage_text: product.usage_text ?? "",
    compatibility_note: product.compatibility_note ?? "",
    guide_key: product.guide_key ?? "",
    is_demo: product.is_demo,
  };
}

export function ProductManager({
  products,
  isOpen,
  onToggleOpen,
  onSaved,
}: ProductManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [adminToken, setAdminToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  function startEdit(product: Product) {
    setEditingId(product.id);
    setEditingSlug(product.slug);
    setForm(productToFormState(product));
    setAdminToken("");
    setFieldErrors({});
    setStatusMessage(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingSlug(null);
    setForm(EMPTY_FORM);
    setAdminToken("");
    setFieldErrors({});
    setStatusMessage(null);
  }

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setFieldErrors({});
    setStatusMessage(null);

    const tokenToSend = adminToken;
    const isEditMode = Boolean(editingId);
    const endpoint = isEditMode
      ? `/api/products/${editingId}`
      : "/api/products";

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          admin_token: tokenToSend,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        product?: Product;
        error?: string;
        errors?: Record<string, string>;
      };

      // Always clear the access token immediately after a write attempt.
      setAdminToken("");

      if (!response.ok || !payload.product) {
        if (payload.errors) {
          setFieldErrors(payload.errors);
        }
        setStatusMessage({
          type: "error",
          text:
            payload.error ||
            "Produk gagal disimpan. Periksa data lalu coba lagi.",
        });
        return;
      }

      const savedProduct = payload.product;
      onSaved(savedProduct, isEditMode ? "edit" : "create");
      setEditingId(null);
      setEditingSlug(null);
      setForm(EMPTY_FORM);
      setStatusMessage({
        type: "success",
        text: isEditMode
          ? `Perubahan untuk "${savedProduct.name}" berhasil disimpan.`
          : `Produk "${savedProduct.name}" berhasil ditambahkan ke katalog.`,
      });
    } catch {
      setAdminToken("");
      setStatusMessage({
        type: "error",
        text: "Koneksi ke server gagal. Nilai formulir tetap dipertahankan agar dapat dicoba lagi.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="kelola-produk"
      className="page-section manager-section"
      aria-labelledby="manager-heading"
    >
      <div className="container">
        <div className="manager-toggle-bar">
          <div>
            <h2 id="manager-heading">Kelola produk</h2>
            <p className="form-hint">
              Area pengelola toko untuk menambah produk baru atau memperbarui
              harga, keterangan, dan status ketersediaan stok.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            aria-expanded={isOpen}
            aria-controls="manager-panel"
            onClick={onToggleOpen}
          >
            {isOpen ? (
              <X size={18} weight="regular" className="icon" aria-hidden="true" />
            ) : (
              <SlidersHorizontal
                size={18}
                weight="regular"
                className="icon"
                aria-hidden="true"
              />
            )}
            <span>{isOpen ? "Tutup pengelola" : "Kelola katalog"}</span>
          </button>
        </div>

        {isOpen && (
          <div id="manager-panel" className="manager-panel">
            {products.length > 0 && (
              <div className="manager-edit-strip">
                <h3>Ubah produk yang ada</h3>
                <p className="form-hint">
                  Pilih produk untuk memperbarui harga, keterangan, atau status
                  stok. Tautan produk tetap sama saat nama diubah.
                </p>
                <ul className="manager-product-list">
                  {products.map((product) => (
                    <li key={product.id} className="manager-product-row">
                      <div className="manager-product-meta">
                        <strong>{product.name}</strong>
                        <span>{formatRupiah(product.price_rupiah)}</span>
                        <span
                          className={
                            product.availability === "available"
                              ? "status-label status-available"
                              : "status-label status-unavailable"
                          }
                        >
                          {product.availability === "available"
                            ? "Tersedia"
                            : "Stok habis"}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => startEdit(product)}
                      >
                        <PencilSimple
                          size={16}
                          weight="regular"
                          className="icon"
                          aria-hidden="true"
                        />
                        <span>Edit</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <h3>
              {editingId ? `Edit produk (${editingSlug})` : "Tambah produk baru"}
            </h3>

            {statusMessage && (
              <div
                className={
                  statusMessage.type === "success"
                    ? "alert alert-success"
                    : "alert alert-error"
                }
                role={statusMessage.type === "error" ? "alert" : "status"}
                aria-live="polite"
              >
                <div className="alert-row">
                  {statusMessage.type === "success" ? (
                    <CheckCircle
                      size={20}
                      weight="duotone"
                      className="icon"
                      aria-hidden="true"
                    />
                  ) : (
                    <WarningCircle
                      size={20}
                      weight="duotone"
                      className="icon"
                      aria-hidden="true"
                    />
                  )}
                  <p>{statusMessage.text}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="product-name" className="form-label">
                    Nama produk
                  </label>
                  <input
                    id="product-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                    placeholder="Contoh: Filter Air Internal Akuarium"
                    className="form-input"
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? "error-name" : undefined
                    }
                  />
                  {fieldErrors.name && (
                    <p id="error-name" className="field-error">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="product-category" className="form-label">
                    Kategori
                  </label>
                  <select
                    id="product-category"
                    name="category"
                    value={form.category}
                    onChange={(e) =>
                      updateField("category", e.target.value as ProductCategory)
                    }
                    className="form-select"
                    aria-invalid={Boolean(fieldErrors.category)}
                    aria-describedby={
                      fieldErrors.category ? "error-category" : undefined
                    }
                  >
                    <option value="turtle">Kura-kura</option>
                    <option value="equipment">Perlengkapan</option>
                  </select>
                  {fieldErrors.category && (
                    <p id="error-category" className="field-error">
                      {fieldErrors.category}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="product-price" className="form-label">
                    Harga (Rupiah)
                  </label>
                  <input
                    id="product-price"
                    name="price_rupiah"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={1000000000}
                    step={1}
                    required
                    value={form.price_rupiah}
                    onChange={(e) =>
                      updateField("price_rupiah", e.target.value)
                    }
                    placeholder="Contoh: 145000"
                    className="form-input"
                    aria-invalid={Boolean(fieldErrors.price_rupiah)}
                    aria-describedby={
                      fieldErrors.price_rupiah ? "error-price" : undefined
                    }
                  />
                  {fieldErrors.price_rupiah && (
                    <p id="error-price" className="field-error">
                      {fieldErrors.price_rupiah}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="product-availability" className="form-label">
                    Status ketersediaan
                  </label>
                  <select
                    id="product-availability"
                    name="availability"
                    value={form.availability}
                    onChange={(e) =>
                      updateField(
                        "availability",
                        e.target.value as ProductAvailability
                      )
                    }
                    className="form-select"
                    aria-invalid={Boolean(fieldErrors.availability)}
                  >
                    <option value="available">Tersedia</option>
                    <option value="unavailable">Stok habis</option>
                  </select>
                  {fieldErrors.availability && (
                    <p className="field-error">{fieldErrors.availability}</p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="product-image" className="form-label">
                    Path atau URL foto (opsional)
                  </label>
                  <input
                    id="product-image"
                    name="image_path"
                    type="text"
                    value={form.image_path}
                    onChange={(e) => updateField("image_path", e.target.value)}
                    placeholder="Kosongkan atau /images/products/nama-foto.jpg"
                    className="form-input"
                    aria-invalid={Boolean(fieldErrors.image_path)}
                    aria-describedby={
                      fieldErrors.image_path ? "error-image" : "hint-image"
                    }
                  />
                  <p id="hint-image" className="form-hint">
                    Jika kosong, katalog menampilkan penanda Foto belum
                    tersedia.
                  </p>
                  {fieldErrors.image_path && (
                    <p id="error-image" className="field-error">
                      {fieldErrors.image_path}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="product-guide" className="form-label">
                    Panduan terkait (opsional)
                  </label>
                  <select
                    id="product-guide"
                    name="guide_key"
                    value={form.guide_key}
                    onChange={(e) => updateField("guide_key", e.target.value)}
                    className="form-select"
                    aria-invalid={Boolean(fieldErrors.guide_key)}
                  >
                    <option value="">Tidak ditautkan</option>
                    {ALL_GUIDE_SECTIONS.map((section) => (
                      <option key={section.key} value={section.key}>
                        {section.title}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.guide_key && (
                    <p className="field-error">{fieldErrors.guide_key}</p>
                  )}
                </div>

                <div className="form-field form-field-full">
                  <label htmlFor="product-description" className="form-label">
                    Deskripsi produk
                  </label>
                  <textarea
                    id="product-description"
                    name="description"
                    required
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Tuliskan keterangan singkat produk (minimal 10 karakter)."
                    className="form-textarea"
                    aria-invalid={Boolean(fieldErrors.description)}
                    aria-describedby={
                      fieldErrors.description ? "error-description" : undefined
                    }
                  />
                  {fieldErrors.description && (
                    <p id="error-description" className="field-error">
                      {fieldErrors.description}
                    </p>
                  )}
                </div>

                {form.category === "turtle" ? (
                  <fieldset className="fieldset-box form-field-full">
                    <legend>Informasi kura-kura (opsional)</legend>
                    <div className="form-grid">
                      <div className="form-field">
                        <label htmlFor="species-name" className="form-label">
                          Nama jenis
                        </label>
                        <input
                          id="species-name"
                          type="text"
                          value={form.species_name}
                          onChange={(e) =>
                            updateField("species_name", e.target.value)
                          }
                          placeholder="Kosongkan jika belum terverifikasi"
                          className="form-input"
                        />
                        {fieldErrors.species_name && (
                          <p className="field-error">
                            {fieldErrors.species_name}
                          </p>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="scientific-name" className="form-label">
                          Nama ilmiah
                        </label>
                        <input
                          id="scientific-name"
                          type="text"
                          value={form.scientific_name}
                          onChange={(e) =>
                            updateField("scientific_name", e.target.value)
                          }
                          placeholder="Kosongkan jika belum terverifikasi"
                          className="form-input"
                        />
                        {fieldErrors.scientific_name && (
                          <p className="field-error">
                            {fieldErrors.scientific_name}
                          </p>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="size-note" className="form-label">
                          Catatan ukuran (dengan satuan)
                        </label>
                        <input
                          id="size-note"
                          type="text"
                          value={form.size_note}
                          onChange={(e) =>
                            updateField("size_note", e.target.value)
                          }
                          placeholder="Contoh: Panjang tempurung sekitar 6 cm"
                          className="form-input"
                        />
                        {fieldErrors.size_note && (
                          <p className="field-error">{fieldErrors.size_note}</p>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="origin-note" className="form-label">
                          Catatan asal
                        </label>
                        <input
                          id="origin-note"
                          type="text"
                          value={form.origin_note}
                          onChange={(e) =>
                            updateField("origin_note", e.target.value)
                          }
                          placeholder="Kosongkan jika tidak tersedia"
                          className="form-input"
                        />
                        {fieldErrors.origin_note && (
                          <p className="field-error">
                            {fieldErrors.origin_note}
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>
                ) : (
                  <fieldset className="fieldset-box form-field-full">
                    <legend>Informasi perlengkapan (wajib)</legend>
                    <div className="form-grid">
                      <div className="form-field form-field-full">
                        <label htmlFor="function-text" className="form-label">
                          Fungsi perlengkapan
                        </label>
                        <textarea
                          id="function-text"
                          required
                          value={form.function_text}
                          onChange={(e) =>
                            updateField("function_text", e.target.value)
                          }
                          placeholder="Jelaskan fungsi alat sesuai manual produsen."
                          className="form-textarea"
                          aria-invalid={Boolean(fieldErrors.function_text)}
                          aria-describedby={
                            fieldErrors.function_text
                              ? "error-function"
                              : undefined
                          }
                        />
                        {fieldErrors.function_text && (
                          <p id="error-function" className="field-error">
                            {fieldErrors.function_text}
                          </p>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="usage-text" className="form-label">
                          Cara pakai singkat
                        </label>
                        <textarea
                          id="usage-text"
                          required
                          value={form.usage_text}
                          onChange={(e) =>
                            updateField("usage_text", e.target.value)
                          }
                          placeholder="Ringkasan cara pasang dan pemakaian."
                          className="form-textarea"
                          aria-invalid={Boolean(fieldErrors.usage_text)}
                          aria-describedby={
                            fieldErrors.usage_text ? "error-usage" : undefined
                          }
                        />
                        {fieldErrors.usage_text && (
                          <p id="error-usage" className="field-error">
                            {fieldErrors.usage_text}
                          </p>
                        )}
                      </div>

                      <div className="form-field">
                        <label
                          htmlFor="compatibility-note"
                          className="form-label"
                        >
                          Kecocokan dan batas penggunaan
                        </label>
                        <textarea
                          id="compatibility-note"
                          required
                          value={form.compatibility_note}
                          onChange={(e) =>
                            updateField("compatibility_note", e.target.value)
                          }
                          placeholder="Habitat yang cocok dan hal yang perlu dicek pada manual."
                          className="form-textarea"
                          aria-invalid={Boolean(fieldErrors.compatibility_note)}
                          aria-describedby={
                            fieldErrors.compatibility_note
                              ? "error-compatibility"
                              : undefined
                          }
                        />
                        {fieldErrors.compatibility_note && (
                          <p id="error-compatibility" className="field-error">
                            {fieldErrors.compatibility_note}
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>
                )}

                <div className="form-field form-field-full">
                  <label htmlFor="admin-token" className="form-label">
                    Kode akses pengelola
                  </label>
                  <input
                    id="admin-token"
                    name="admin_token"
                    type="password"
                    autoComplete="off"
                    required
                    value={adminToken}
                    onChange={(e) => setAdminToken(e.target.value)}
                    placeholder="Masukkan kode akses pengelola"
                    className="form-input"
                  />
                  <p className="form-hint">
                    Kode diverifikasi di server untuk setiap perubahan dan tidak
                    disimpan di browser.
                  </p>
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  <PlusCircle
                    size={18}
                    weight="regular"
                    className="icon"
                    aria-hidden="true"
                  />
                  <span>
                    {submitting
                      ? "Menyimpan..."
                      : editingId
                        ? "Simpan perubahan"
                        : "Simpan produk"}
                  </span>
                </button>

                {editingId && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={cancelEdit}
                    disabled={submitting}
                  >
                    <X size={18} weight="regular" className="icon" aria-hidden="true" />
                    <span>Batal edit</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
