import type { Product } from "@/lib/types";
import { withoutTrailingPeriod } from "@/lib/ui-copy";

export function ProductSpecifications({ product }: { product: Product }) {
  const isTurtle = product.category === "turtle";
  const rows = (isTurtle
    ? [
        ["Nama jenis", product.species_name],
        ["Nama ilmiah", product.scientific_name],
        ["Ukuran", product.size_note],
        ["Asal", product.origin_note],
      ]
    : [
        ["Fungsi", product.function_text],
        ["Cara pakai", product.usage_text],
        ["Kecocokan & batas pakai", product.compatibility_note],
      ]
  ).filter(([, value]) => value?.trim());

  if (rows.length === 0) return null;

  return (
    <div className="spec-block">
      <h2>{isTurtle ? "Informasi kura-kura" : "Fungsi dan penggunaan"}</h2>
      <dl className="spec-list">
        {rows.map(([label, value]) => (
          <div className="spec-row" key={label}>
            <dt>{label}</dt>
            <dd className={label === "Nama ilmiah" ? "scientific-name" : undefined}>
              {label === "Nama ilmiah" || label === "Nama jenis" ? value : value && withoutTrailingPeriod(value)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
