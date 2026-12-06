export type ProductCategory = "turtle" | "equipment";
export type ProductAvailability = "available" | "unavailable";

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price_rupiah: number;
  description: string;
  image_path: string | null;
  availability: ProductAvailability;
  species_name: string | null;
  scientific_name: string | null;
  size_note: string | null;
  origin_note: string | null;
  function_text: string | null;
  usage_text: string | null;
  compatibility_note: string | null;
  guide_key: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductWritePayload {
  name: string;
  category: ProductCategory;
  price_rupiah: number;
  description: string;
  image_path: string | null;
  availability: ProductAvailability;
  species_name: string | null;
  scientific_name: string | null;
  size_note: string | null;
  origin_note: string | null;
  function_text: string | null;
  usage_text: string | null;
  compatibility_note: string | null;
  guide_key: string | null;
  is_demo: boolean;
}
