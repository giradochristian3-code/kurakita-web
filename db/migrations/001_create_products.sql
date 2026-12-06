CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 3 AND 120),
  category TEXT NOT NULL CHECK (category IN ('turtle', 'equipment')),
  price_rupiah BIGINT NOT NULL CHECK (price_rupiah > 0 AND price_rupiah <= 1000000000),
  description TEXT NOT NULL CHECK (char_length(btrim(description)) BETWEEN 10 AND 3000),
  image_path TEXT,
  availability TEXT NOT NULL CHECK (availability IN ('available', 'unavailable')),
  species_name TEXT,
  scientific_name TEXT,
  size_note TEXT,
  origin_note TEXT,
  function_text TEXT,
  usage_text TEXT,
  compatibility_note TEXT,
  guide_key TEXT,
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT products_equipment_fields_required CHECK (
    category <> 'equipment' OR (
      function_text IS NOT NULL AND char_length(btrim(function_text)) >= 5 AND
      usage_text IS NOT NULL AND char_length(btrim(usage_text)) >= 5 AND
      compatibility_note IS NOT NULL AND char_length(btrim(compatibility_note)) >= 5
    )
  )
);

CREATE INDEX IF NOT EXISTS idx_products_created_at
  ON products (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_products_category_availability
  ON products (category, availability);
