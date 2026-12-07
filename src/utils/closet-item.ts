import { WARMTH_LEVELS, WEATHER_RESISTANCE_LEVELS } from "@/constants/closet";
import { CATEGORY_ATTRIBUTES } from "@/constants/presets";
import type { ClosetItemType } from "@/types";

const ATTRIBUTE_FIELD_KEYS = {
  fit: "fits",
  silhouette: "silhouettes",
  length: "lengths",
} as const;

type AttributeField = keyof typeof ATTRIBUTE_FIELD_KEYS;

function isAttributeField(field: EditableField): field is AttributeField {
  return field in ATTRIBUTE_FIELD_KEYS;
}

export type EditableField =
  | "name"
  | "category"
  | "subcategory"
  | "color"
  | "material"
  | "fit"
  | "silhouette"
  | "length"
  | "formality"
  | "style"
  | "warmth"
  | "waterResistance"
  | "windResistance"
  | "size"
  | "wornCount";

const FOOTWEAR_HIDDEN_FIELDS: ReadonlySet<EditableField> = new Set([
  "fit",
  "silhouette",
  "length",
]);

export const FIELD_LABELS: Record<EditableField, string> = {
  name: "Name",
  category: "Category",
  subcategory: "Subcategory",
  color: "Color",
  material: "Material",
  fit: "Fit",
  silhouette: "Silhouette",
  length: "Length",
  formality: "Formality",
  style: "Style",
  warmth: "Warmth",
  waterResistance: "Water resistance",
  windResistance: "Wind resistance",
  size: "Size",
  wornCount: "Times worn",
};

export const MORE_INFO_FIELDS: EditableField[] = [
  "subcategory",
  "color",
  "material",
  "fit",
  "silhouette",
  "length",
  "formality",
  "style",
  "warmth",
  "waterResistance",
  "windResistance",
  "size",
  "wornCount",
];

export function isFieldAvailableForCategory(
  category: ClosetItemType["category"],
  field: EditableField,
): boolean {
  if (!isAttributeField(field)) {
    return true;
  }

  const rules =
    CATEGORY_ATTRIBUTES[category as keyof typeof CATEGORY_ATTRIBUTES];
  if (!rules) {
    return false;
  }

  const attrKey = ATTRIBUTE_FIELD_KEYS[field];
  return rules[attrKey].length > 0;
}

export function getMoreInfoFields(item: ClosetItemType): EditableField[] {
  return MORE_INFO_FIELDS.filter((field) =>
    isFieldAvailableForCategory(item.category, field),
  );
}

export function capitalize(value: string): string {
  return value
    .split(/[-_ ]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatResistanceLevel(value: number): string {
  const label = WEATHER_RESISTANCE_LEVELS.find(
    (level) => level.value === value,
  )?.label;
  return `${value} · ${capitalize(label ?? "unknown")}`;
}

export function formatField(
  item: ClosetItemType,
  field: EditableField,
): string | null {
  switch (field) {
    case "name":
      return item.name;
    case "category":
      return capitalize(item.category.replace(/([A-Z])/g, " $1"));
    case "subcategory":
      return capitalize(item.subCategory);
    case "color":
      return item.colorHex;
    case "material":
      return (item.materials ?? []).length > 0
        ? (item.materials ?? []).map(capitalize).join(", ")
        : null;
    case "fit":
      return item.fit && item.category !== "footwear"
        ? capitalize(item.fit)
        : null;
    case "silhouette":
      return item.silhouette && item.category !== "footwear"
        ? capitalize(item.silhouette)
        : null;
    case "length":
      return item.length && item.category !== "footwear"
        ? capitalize(item.length)
        : null;
    case "formality":
      return item.formalities.length > 0
        ? item.formalities.map(capitalize).join(", ")
        : null;
    case "style":
      return item.styles.length > 0
        ? item.styles.map(capitalize).join(", ")
        : null;
    case "warmth": {
      const label = WARMTH_LEVELS.find(
        (level) => level.value === item.warmth,
      )?.label;
      return `${item.warmth} · ${capitalize(label ?? "unknown")}`;
    }
    case "waterResistance":
      return formatResistanceLevel(item.waterResistance);
    case "windResistance":
      return formatResistanceLevel(item.windResistance);
    case "size":
      return item.size;
    case "wornCount":
      return String(item.wornCount);
  }
}
