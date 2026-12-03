// Tag lists for closet items. Values are stored lowercase; labels are for display.

export const CATEGORIES = [
  "top",
  "bottom",
  "outerwear",
  "footwear",
  "accessory",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const CATEGORY_LABELS: Record<Category, string> = {
  top: "Top",
  bottom: "Bottom",
  outerwear: "Outerwear",
  footwear: "Footwear",
  accessory: "Accessory",
};

// Subcategories depend on the category. Every list ends in "other".
export const SUBCATEGORIES: Record<Category, readonly string[]> = {
  top: ["t-shirt", "long-sleeve", "blouse", "dress-shirt", "other"],
  bottom: ["jeans", "trousers", "shorts", "skirt", "other"],
  outerwear: ["jacket", "coat", "blazer", "hoodie", "other"],
  footwear: ["sneakers", "boots", "loafers", "sandals", "other"],
  accessory: ["belt", "hat", "scarf", "bag", "other"],
};

export const MATERIALS = [
  "cotton",
  "denim",
  "linen",
  "wool",
  "leather",
  "synthetic",
  "other",
] as const;
export type Material = (typeof MATERIALS)[number];

export const FITS = ["slim", "regular", "relaxed", "oversized"] as const;
export type Fit = (typeof FITS)[number];

export const FORMALITIES = [
  "casual",
  "smart-casual",
  "business-casual",
  "formal",
] as const;
export type Formality = (typeof FORMALITIES)[number];

export const STYLES = [
  "streetwear",
  "minimalist",
  "vintage",
  "alternative",
  "preppy",
  "athletic",
] as const;
export type StyleTag = (typeof STYLES)[number];

// 0 = no added warmth, 4 = very warm
export const WARMTH_LEVELS = [0, 1, 2, 3, 4] as const;
export type Warmth = (typeof WARMTH_LEVELS)[number];
export const WARMTH_LABELS: Record<Warmth, string> = {
  0: "None",
  1: "Light",
  2: "Medium",
  3: "Warm",
  4: "Very warm",
};

export const RESISTANCE = ["none", "low", "medium", "high"] as const;
export type Resistance = (typeof RESISTANCE)[number];

// Colors offered as quick picks when entering a hex code
export const PRESET_COLORS = [
  "#000000",
  "#FFFFFF",
  "#808080",
  "#2B2B2B",
  "#1F3A5F",
  "#8B0000",
  "#2E5E3E",
  "#C19A6B",
  "#D4B996",
  "#F5E6CA",
] as const;
