import type { Product, ProductCategory } from "@/lib/types";

export type CategoryFilter = "all" | ProductCategory;

export interface CatalogFilterCriteria {
  query: string;
  category: CategoryFilter;
}

export function filterProducts(
  products: Product[],
  criteria: CatalogFilterCriteria
): Product[] {
  const normalizedQuery = criteria.query.trim().toLowerCase();

  return products.filter((product) => {
    if (criteria.category !== "all" && product.category !== criteria.category) {
      return false;
    }

    if (!normalizedQuery) {
      return true;
    }

    const searchable = [
      product.name,
      product.description,
      product.species_name ?? "",
      product.scientific_name ?? "",
      product.function_text ?? "",
    ]
      .join(" ")
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}
