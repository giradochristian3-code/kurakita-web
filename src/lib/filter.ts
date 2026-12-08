import type { Product, ProductCategory } from "@/lib/types";

export type CategoryFilter = "all" | ProductCategory | "land" | "water";

export function getTurtleHabitat(product: Product): "land" | "water" | null {
  if (product.category !== "turtle") return null;
  const name = product.name.toLowerCase();
  if (/(?:^|[^a-z])darat(?:$|[^a-z])/.test(name)) return "land";
  if (/(?:^|[^a-z])air(?:$|[^a-z])/.test(name)) return "water";
  return null;
}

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
    if (criteria.category === "land" || criteria.category === "water") {
      if (getTurtleHabitat(product) !== criteria.category) return false;
    } else if (criteria.category !== "all" && product.category !== criteria.category) {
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
