"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  CheckCircle,
  PencilSimple,
  PlusCircle,
  MagnifyingGlass,
  Package,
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
import { ProductImage } from "@/components/ProductImage";
import { withoutTrailingPeriod } from "@/lib/ui-copy";

interface ProductManagerProps {
  products: Product[];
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
  onSaved,
}: ProductManagerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [availability, setAvailability] = useState<"all" | ProductAvailability>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
    sessionExpired?: boolean;
  } | null>(null);

  function startEdit(product: Product) {
    setEditingId(product.id);
    setEditingSlug(product.slug);
    setForm(productToFormState(product));
    setFieldErrors({});
    setStatusMessage(null);
    dialog.current?.showModal();
    requestAnimationFrame(() => nameInput.current?.focus());
  }

  function cancelEdit() {
    setEditingId(null);
    setEditingSlug(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
    setStatusMessage(null);
    dialog.current?.close();
  }

  function startCreate() {
    cancelEdit();
    dialog.current?.showModal();
    requestAnimationFrame(() => nameInput.current?.focus());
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
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        product?: Product;
        error?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !payload.product) {
        if (payload.errors) {
          setFieldErrors(payload.errors);
        }
        setStatusMessage({
          type: "error",
          sessionExpired: response.status === 401,
          text: response.status === 401
            ? "Sesi pengelola berakhir. Masuk lagi di tab baru, lalu coba simpan. Isian di sini tetap tersedia."
            : payload.error || "Produk gagal disimpan. Periksa data lalu coba lagi.",
        });
        requestAnimationFrame(() => {
          const invalidField = dialog.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
          (invalidField ?? feedbackRef.current)?.focus();
        });
        return;
      }

      const savedProduct = payload.product;
      onSaved(savedProduct, isEditMode ? "edit" : "create");
      dialog.current?.close();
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
      setStatusMessage({
        type: "error",
        text: "Koneksi ke server gagal. Nilai formulir tetap dipertahankan agar dapat dicoba lagi.",
      });
      requestAnimationFrame(() => feedbackRef.current?.focus());
    } finally {
      setSubmitting(false);
    }
  }

  const availableCount = products.filter(product => product.availability === "available").length;
  const visibleProducts = products.filter(product =>
    (availability === "all" || product.availability === availability) &&
    product.name.toLocaleLowerCase("id").includes(query.trim().toLocaleLowerCase("id"))
  );
  const feedback = statusMessage && (
              <div
                ref={feedbackRef}
                tabIndex={-1}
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
                  <div><p>{withoutTrailingPeriod(statusMessage.text)}</p>{statusMessage.sessionExpired && <Link className="admin-login-retry" href="/admin/login" target="_blank" rel="noreferrer">Masuk di tab baru</Link>}</div>
                </div>
              </div>
            );

  return (
    <section id="kelola-produk" className="admin-workspace" aria-labelledby="manager-heading">
      <div className="admin-page-heading">
        <div><h1 id="manager-heading">Produk</h1><p>Atur produk, harga, dan ketersediaan di etalase</p></div>
        <button type="button" className="btn btn-primary" onClick={startCreate}><PlusCircle size={20} aria-hidden="true" />Tambah produk</button>
      </div>
      <div className="admin-inventory-summary" aria-label="Ringkasan produk saat ini">
        <div><Package size={25} aria-hidden="true" /><span><strong>{products.length}</strong>Produk tersimpan</span></div>
        <p><strong>{availableCount}</strong> tersedia<span aria-hidden="true">/</span><strong>{products.length - availableCount}</strong> stok habis</p>
      </div>
      {statusMessage?.type === "success" && feedback}
      <div className="admin-product-panel">
        <div className="admin-table-toolbar">
          <div className="admin-search"><MagnifyingGlass size={20} aria-hidden="true" /><label className="sr-only" htmlFor="admin-product-search">Cari produk</label><input id="admin-product-search" type="search" autoComplete="off" placeholder="Cari nama produk" value={query} onChange={event => setQuery(event.target.value)} /></div>
          <div className="admin-status-filter"><label htmlFor="admin-availability-filter">Status</label><select id="admin-availability-filter" value={availability} onChange={event => setAvailability(event.target.value as typeof availability)}><option value="all">Semua status</option><option value="available">Tersedia</option><option value="unavailable">Stok habis</option></select></div>
        </div>
        {visibleProducts.length > 0 ? <table className="admin-product-table">
          <caption className="sr-only">Produk katalog yang dapat dikelola</caption>
          <thead><tr><th scope="col">Produk</th><th scope="col">Harga</th><th scope="col">Ketersediaan</th><th scope="col"><span className="sr-only">Tindakan</span></th></tr></thead>
          <tbody>{visibleProducts.map(product => <tr key={product.id}>
            <th scope="row"><div className="admin-product-name"><ProductImage src={product.image_path} productName={product.name} sizes="52px" /><span>{product.name}<small>{product.category === "turtle" ? "Kura-kura" : "Perlengkapan"}</small></span></div></th>
            <td data-label="Harga">{formatRupiah(product.price_rupiah)}</td>
            <td data-label="Ketersediaan"><span className={`status-label ${product.availability === "available" ? "status-available" : "status-unavailable"}`}>{product.availability === "available" ? "Tersedia" : "Stok habis"}</span></td>
            <td><button type="button" className="admin-edit-button" aria-label={`Edit ${product.name}`} onClick={() => startEdit(product)}><PencilSimple size={18} aria-hidden="true" />Edit</button></td>
          </tr>)}</tbody>
        </table> : <div className="admin-empty" role="status"><Package size={32} aria-hidden="true" /><h2>{products.length ? "Produk tidak ditemukan" : "Belum ada produk"}</h2><p>{products.length ? "Coba kata kunci lain atau ubah filter status" : "Tambahkan produk pertama untuk mengisi etalase toko"}</p>{products.length > 0 && <button type="button" className="btn btn-secondary" onClick={() => { setQuery(""); setAvailability("all"); }}>Reset pencarian</button>}</div>}
        <p className="admin-table-count" role="status">Menampilkan {visibleProducts.length} dari {products.length} produk</p>
      </div>
      <p className="admin-bundle-note">Daftar ini memuat produk satuan, paket hemat belum dapat diedit di panel ini</p>
      <dialog ref={dialog} className="product-editor" aria-labelledby="product-editor-title" onCancel={event => { if (submitting) event.preventDefault(); else cancelEdit(); }}>
        <div className="product-editor-heading"><div><h2 id="product-editor-title">{editingId ? "Edit produk" : "Tambah produk"}</h2><p>{editingSlug ? `Tautan produk: /produk/${editingSlug}` : "Isi informasi produk untuk ditampilkan di katalog"}</p></div><button type="button" className="header-icon-button" aria-label="Tutup formulir" onClick={cancelEdit} disabled={submitting}><X size={23} aria-hidden="true" /></button></div>
        {statusMessage?.type === "error" && feedback}
        <form onSubmit={handleSubmit} noValidate autoComplete="off" aria-busy={submitting}>
          <fieldset className="editor-fields" disabled={submitting}>
              <div className="form-grid">
                <div className="form-field">
                  <label htmlFor="product-name" className="form-label">
                    Nama produk
                  </label>
                  <input
                    ref={nameInput}
                    id="product-name"
                    name="kurakita_product_title"
                    type="text"
                    autoComplete="off"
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
                      {withoutTrailingPeriod(fieldErrors.name)}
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
                      {withoutTrailingPeriod(fieldErrors.category)}
                    </p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="product-price" className="form-label">
                    Harga (Rupiah)
                  </label>
                  <input
                    id="product-price"
                    name="kurakita_price_rupiah"
                    type="number"
                    autoComplete="off"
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
                      {withoutTrailingPeriod(fieldErrors.price_rupiah)}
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
                    <p className="field-error">{withoutTrailingPeriod(fieldErrors.availability)}</p>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="product-image" className="form-label">
                    Path atau URL foto (opsional)
                  </label>
                  <input
                    id="product-image"
                    name="kurakita_image_path"
                    type="text"
                    autoComplete="off"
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
                    tersedia
                  </p>
                  {fieldErrors.image_path && (
                    <p id="error-image" className="field-error">
                      {withoutTrailingPeriod(fieldErrors.image_path)}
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
                    <p className="field-error">{withoutTrailingPeriod(fieldErrors.guide_key)}</p>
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
                    placeholder="Tuliskan keterangan singkat produk (minimal 10 karakter)"
                    className="form-textarea"
                    aria-invalid={Boolean(fieldErrors.description)}
                    aria-describedby={
                      fieldErrors.description ? "error-description" : undefined
                    }
                  />
                  {fieldErrors.description && (
                    <p id="error-description" className="field-error">
                      {withoutTrailingPeriod(fieldErrors.description)}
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
                          autoComplete="off"
                          value={form.species_name}
                          onChange={(e) =>
                            updateField("species_name", e.target.value)
                          }
                          placeholder="Kosongkan jika belum terverifikasi"
                          className="form-input"
                          aria-invalid={Boolean(fieldErrors.species_name)}
                          aria-describedby={fieldErrors.species_name ? "error-species-name" : undefined}
                        />
                        {fieldErrors.species_name && (
                          <p id="error-species-name" className="field-error">
                            {withoutTrailingPeriod(fieldErrors.species_name)}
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
                          autoComplete="off"
                          value={form.scientific_name}
                          onChange={(e) =>
                            updateField("scientific_name", e.target.value)
                          }
                          placeholder="Kosongkan jika belum terverifikasi"
                          className="form-input"
                          aria-invalid={Boolean(fieldErrors.scientific_name)}
                          aria-describedby={fieldErrors.scientific_name ? "error-scientific-name" : undefined}
                        />
                        {fieldErrors.scientific_name && (
                          <p id="error-scientific-name" className="field-error">
                            {withoutTrailingPeriod(fieldErrors.scientific_name)}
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
                          autoComplete="off"
                          value={form.size_note}
                          onChange={(e) =>
                            updateField("size_note", e.target.value)
                          }
                          placeholder="Contoh: Panjang tempurung sekitar 6 cm"
                          className="form-input"
                          aria-invalid={Boolean(fieldErrors.size_note)}
                          aria-describedby={fieldErrors.size_note ? "error-size-note" : undefined}
                        />
                        {fieldErrors.size_note && (
                          <p id="error-size-note" className="field-error">{withoutTrailingPeriod(fieldErrors.size_note)}</p>
                        )}
                      </div>

                      <div className="form-field">
                        <label htmlFor="origin-note" className="form-label">
                          Catatan asal
                        </label>
                        <input
                          id="origin-note"
                          type="text"
                          autoComplete="off"
                          value={form.origin_note}
                          onChange={(e) =>
                            updateField("origin_note", e.target.value)
                          }
                          placeholder="Kosongkan jika tidak tersedia"
                          className="form-input"
                          aria-invalid={Boolean(fieldErrors.origin_note)}
                          aria-describedby={fieldErrors.origin_note ? "error-origin-note" : undefined}
                        />
                        {fieldErrors.origin_note && (
                          <p id="error-origin-note" className="field-error">
                            {withoutTrailingPeriod(fieldErrors.origin_note)}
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
                          placeholder="Jelaskan fungsi alat sesuai manual produsen"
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
                            {withoutTrailingPeriod(fieldErrors.function_text)}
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
                          placeholder="Ringkasan cara pasang dan pemakaian"
                          className="form-textarea"
                          aria-invalid={Boolean(fieldErrors.usage_text)}
                          aria-describedby={
                            fieldErrors.usage_text ? "error-usage" : undefined
                          }
                        />
                        {fieldErrors.usage_text && (
                          <p id="error-usage" className="field-error">
                            {withoutTrailingPeriod(fieldErrors.usage_text)}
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
                          placeholder="Habitat yang cocok dan hal yang perlu dicek pada manual"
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
                            {withoutTrailingPeriod(fieldErrors.compatibility_note)}
                          </p>
                        )}
                      </div>
                    </div>
                  </fieldset>
                )}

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
                      ? "Menyimpan"
                      : editingId
                        ? "Simpan perubahan"
                        : "Simpan produk"}
                  </span>
                </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={cancelEdit}
                    disabled={submitting}
                  >
                    <X size={18} weight="regular" className="icon" aria-hidden="true" />
                    <span>Batal</span>
                  </button>
              </div>
          </fieldset>
            </form>
      </dialog>
    </section>
  );
}
