/** Shared by the admin forms, the product filters and the homepage wedding cards. */
export const WEDDING_EVENTS = ["Engagement", "Cocktail", "Reception", "Sangeet", "Mehendi"];

// Add a type here and it appears in the admin form; shoppers see it once a product uses it.
export const PRODUCT_TYPES = ["Saree", "Lehenga", "Suit", "Gown"];

/** Products saved before types existed are all sarees. */
export const productTypeOf = (p: { productType?: string }) => p.productType?.trim() || "Saree";

export const DIMENSION_KEYS = [
  "sareeDimension",
  "blouseType",
  "blouseDimension",
  "kurtaDimension",
  "salwarDimension",
  "dupattaDimension",
] as const;
export type DimensionKey = (typeof DIMENSION_KEYS)[number];

export const DIMENSION_LABELS: Record<DimensionKey, string> = {
  sareeDimension: "Saree Dimension",
  blouseType: "Blouse Type",
  blouseDimension: "Blouse Dimension",
  kurtaDimension: "Kurta Dimension",
  salwarDimension: "Salwar Dimension",
  dupattaDimension: "Dupatta Dimension",
};

// Which of those fields each product type has. A lehenga has no dimensions.
const FIELDS_BY_TYPE: Record<string, readonly DimensionKey[]> = {
  Saree: ["sareeDimension", "blouseType", "blouseDimension"],
  Lehenga: ["blouseType"],
  Suit: ["kurtaDimension", "salwarDimension", "dupattaDimension"],
};

export const dimensionFields = (type: string): readonly DimensionKey[] => FIELDS_BY_TYPE[type] ?? [];

export const DEFAULT_SAREE_DIMENSION = "6.50 m";

/** Swatches offered in the admin forms; products store the hex value. */
export const PRESET_COLORS = [
  { label: "Ruby Red", hex: "#9B1B30" },
  { label: "Deep Maroon", hex: "#5C1A1A" },
  { label: "Royal Blue", hex: "#1B3A6B" },
  { label: "Firozi", hex: "#1FB5AD" },
  { label: "Green", hex: "#2E7D32" },
  { label: "Peacock Green", hex: "#006B5E" },
  { label: "Gold", hex: "#C8960C" },
  { label: "Ivory", hex: "#F5F0E8" },
  { label: "Mustard", hex: "#C89A2A" },
  { label: "Rose Pink", hex: "#D4687A" },
  { label: "Violet", hex: "#6B3FA0" },
  { label: "Orange", hex: "#E65100" },
  { label: "Brick Orange", hex: "#C4562A" },
  { label: "Teal", hex: "#0F7E7E" },
  { label: "Navy", hex: "#1A237E" },
  { label: "Beige", hex: "#D4C5A9" },
  { label: "Black", hex: "#1A1A1A" },
  { label: "White", hex: "#F8F8F8" },
];

export const PRESET_CATEGORIES = [
  "Kanjivaram Silk",
  "Banarasi Brocade",
  "Chanderi Cotton",
  "Organza Sheer",
  "Tussar Silk",
  "Bridal Collection",
  "Bandhani Tie & Dye",
  "Patan Patola",
  "Linen Wear",
  "Paithani",
];

/** Preset categories plus every one already used on a product, without repeats. */
export function categoryOptions(used: (string | undefined)[]): string[] {
  const seen = new Set(["other", "other (custom)", "uncategorised"]);
  return [...PRESET_CATEGORIES, ...used].flatMap((value) => {
    const name = value?.trim() ?? "";
    if (!name || seen.has(name.toLowerCase())) return [];
    seen.add(name.toLowerCase());
    return [name];
  });
}
