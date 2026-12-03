import {
  WEATHER_RESISTANCE_LEVELS,
  WARMTH_LEVELS,
} from "@/constants/closet";
import type { ClosetItemType } from "@/types";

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
  return value
    .split(/[-_ ]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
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
      return item.fit ? capitalize(item.fit) : null;
    case "formality":
      return item.formalities.length > 0
        ? item.formalities.map(capitalize).join(", ")
        : null;
    case "style":
      return item.styles.length > 0
        ? item.styles.map(capitalize).join(", ")
        : null;
    case "warmth": {
      const label = WARMTH_LEVELS.find((level) => level.value === item.warmth)?.label;
      return `${item.warmth} · ${capitalize(label ?? "unknown")}`;
    }
    case "resistance": {
      const water = WEATHER_RESISTANCE_LEVELS.find(
        (level) => level.value === item.waterResistance,
      )?.label;
      const wind = WEATHER_RESISTANCE_LEVELS.find(
        (level) => level.value === item.windResistance,
      )?.label;
      return `Water: ${capitalize(water ?? "unknown")} · Wind: ${capitalize(wind ?? "unknown")}`;
    }
    case "size":
      return item.size;
    case "wornCount":
      return String(item.wornCount);
  }
}
