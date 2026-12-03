import {
  CATEGORIES,
  CATEGORY_LABELS,
  FITS,
  FORMALITIES,
  MATERIALS,
  RESISTANCE,
  STYLES,
  SUBCATEGORIES,
  WARMTH_LABELS,
  WARMTH_LEVELS,
  Warmth,
} from "@/constants/clothing";
import { ClosetItem, ClothingDetails, ClothingItemUpdate } from "@/types/clothing";
import { normalizeHex } from "@/utils/color";

// Every field the item page can edit
export type EditableField =
  | "name"
  | "category"
  | "subcategory"
  | "color"
  | "material"
  | "fit"
  | "formality"
  | "style"
  | "warmth"
  | "resistance"
  | "size"
  | "wornCount";

export const FIELD_LABELS: Record<EditableField, string> = {
  name: "Name",
  category: "Category",
  subcategory: "Subcategory",
  color: "Color",
  material: "Material",
  fit: "Fit",
  formality: "Formality",
  style: "Style",
  warmth: "Warmth",
  resistance: "Water/wind resistance",
  size: "Size",
  wornCount: "Times worn",
};

// Fields shown inside the "More info" section
export const MORE_INFO_FIELDS: EditableField[] = [
  "subcategory",
  "color",
  "material",
  "fit",
  "formality",
  "style",
  "warmth",
  "resistance",
  "size",
  "wornCount",
];

export function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function pickOne<T extends string>(list: readonly T[], value: unknown): T | null {
  if (typeof value !== "string") return null;
  const key = value.trim().toLowerCase();
  return (list as readonly string[]).includes(key) ? (key as T) : null;
}

function normalizeWarmth(value: unknown): Warmth | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  const rounded = Math.min(Math.max(Math.round(value), 0), 4);
  return (WARMTH_LEVELS as readonly number[]).includes(rounded)
    ? (rounded as Warmth)
    : null;
}

/**
 * Turns any stored or edited value into a valid ClothingDetails object.
 * Old items saved before tags existed get sensible defaults, and category
 * values like "Top" are lowercased.
 */
export function normalizeDetails(raw: Partial<ClothingDetails>): ClothingDetails {
  const category: ClothingDetails["category"] =
    pickOne(CATEGORIES, raw.category) ?? "accessory";

  const size = typeof raw.size === "string" ? raw.size.trim() : "";
  const wornCount = Math.max(0, Math.floor(Number(raw.wornCount) || 0));

  return {
    name: typeof raw.name === "string" ? raw.name.trim() : "",
    category,
    // subcategories are checked against the category, so a change of category clears invalid ones
    subcategory: pickOne(SUBCATEGORIES[category], raw.subcategory),
    color: normalizeHex(typeof raw.color === "string" ? raw.color : null),
    material: pickOne(MATERIALS, raw.material),
    fit: pickOne(FITS, raw.fit),
    formality: pickOne(FORMALITIES, raw.formality),
    style: pickOne(STYLES, raw.style),
    warmth: normalizeWarmth(raw.warmth),
    resistance: pickOne(RESISTANCE, raw.resistance),
    size: size === "" ? null : size,
    wornCount,
  };
}

export function applyUpdate(
  current: ClothingDetails,
  changes: ClothingItemUpdate,
): ClothingDetails {
  return normalizeDetails({ ...current, ...changes });
}

// Human-readable value for a field, or null when it hasn't been set
export function formatField(item: ClosetItem, field: EditableField): string | null {
  switch (field) {
    case "name":
      return item.name;
    case "category":
      return CATEGORY_LABELS[item.category];
    case "subcategory":
      return item.subcategory ? capitalize(item.subcategory) : null;
    case "color":
      return item.color;
    case "material":
      return item.material ? capitalize(item.material) : null;
    case "fit":
      return item.fit ? capitalize(item.fit) : null;
    case "formality":
      return item.formality ? capitalize(item.formality) : null;
    case "style":
      return item.style ? capitalize(item.style) : null;
    case "warmth":
      return item.warmth === null
        ? null
        : `${item.warmth} · ${WARMTH_LABELS[item.warmth]}`;
    case "resistance":
      return item.resistance ? capitalize(item.resistance) : null;
    case "size":
      return item.size;
    case "wornCount":
      return String(item.wornCount);
  }
}
