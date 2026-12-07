import { CATEGORIES, SUB_CATEGORIES } from "@/constants/closet";
import type {
  Category,
  ClosetItemType,
  Fit,
  Formality,
  Length,
  Material,
  Silhouette,
  Style,
  SubCategory,
  WarmthLevel,
  WeatherResistance,
} from "@/types";

// "any" = no filter; the others are the three worn-count buckets
export type WornFilter = "any" | "never" | "few" | "many";

export type ClosetFilters = {
  categories: Category[];
  subcategories: SubCategory[];
  colors: string[];
  materials: Material[];
  fits: Fit[];
  silhouettes: Silhouette[];
  lengths: Length[];
  formalities: Formality[];
  styles: Style[];
  warmths: WarmthLevel[];
  waterResistance: WeatherResistance | null;
  windResistance: WeatherResistance | null;
  sizes: string[];
  worn: WornFilter;
};

export const EMPTY_FILTERS: ClosetFilters = {
  categories: [],
  subcategories: [],
  colors: [],
  materials: [],
  fits: [],
  silhouettes: [],
  lengths: [],
  formalities: [],
  styles: [],
  warmths: [],
  waterResistance: null,
  windResistance: null,
  sizes: [],
  worn: "any",
};

// Within one tag, selecting several values means "any of these".
// Across tags, every selected tag must match.
function matchesAny<T>(
  selected: readonly T[],
  value: T | null | undefined,
): boolean {
  return selected.length === 0 || (value != null && selected.includes(value));
}

function matchesSingle<T>(
  selected: T | null | undefined,
  value: T | null | undefined,
): boolean {
  return selected == null || value === selected;
}

function matchesWorn(filter: WornFilter, count: number): boolean {
  switch (filter) {
    case "any":
      return true;
    case "never":
      return count === 0;
    case "few":
      return count >= 1 && count <= 4;
    case "many":
      return count >= 5;
  }
}

export function applyFilters(
  items: ClosetItemType[],
  f: ClosetFilters,
): ClosetItemType[] {
  return items.filter(
    (item) =>
      matchesAny(f.categories, item.category) &&
      matchesAny(f.subcategories, item.subCategory) &&
      matchesAny(f.colors, item.colorHex) &&
      (f.materials.length === 0 ||
        (item.materials ?? []).some((material) =>
          f.materials.includes(material),
        )) &&
      matchesAny(f.fits, item.fit) &&
      matchesAny(f.silhouettes, item.silhouette) &&
      matchesAny(f.lengths, item.length) &&
      (f.formalities.length === 0 ||
        (item.formalities ?? []).some((formality) =>
          f.formalities.includes(formality),
        )) &&
      (f.styles.length === 0 ||
        (item.styles ?? []).some((style) => f.styles.includes(style))) &&
      matchesAny(f.warmths, item.warmth) &&
      matchesSingle(f.waterResistance, item.waterResistance) &&
      matchesSingle(f.windResistance, item.windResistance) &&
      matchesAny(f.sizes, item.size) &&
      matchesWorn(f.worn, item.wornCount),
  );
}

export function countActiveFilters(f: ClosetFilters): number {
  return (
    f.categories.length +
    f.subcategories.length +
    f.colors.length +
    f.materials.length +
    f.fits.length +
    f.silhouettes.length +
    f.lengths.length +
    f.formalities.length +
    f.styles.length +
    f.warmths.length +
    (f.waterResistance != null ? 1 : 0) +
    (f.windResistance != null ? 1 : 0) +
    f.sizes.length +
    (f.worn === "any" ? 0 : 1)
  );
}

// Subcategories to offer: those of the chosen categories, or all of them when none is chosen
export function subcategoryOptions(
  categories: readonly Category[],
): SubCategory[] {
  const source = categories.length > 0 ? categories : CATEGORIES;
  const all = new Set<SubCategory>();
  for (const category of source) {
    for (const subcategory of SUB_CATEGORIES[category]) {
      all.add(subcategory);
    }
  }
  return Array.from(all);
}

// Drops selected subcategories that no longer belong to the chosen categories
export function pruneFilters(f: ClosetFilters): ClosetFilters {
  const allowed = subcategoryOptions(f.categories);
  return {
    ...f,
    subcategories: f.subcategories.filter((sub) => allowed.includes(sub)),
  };
}

export function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((entry) => entry !== value)
    : [...list, value];
}

// Unique, non-empty values in sorted order, e.g. the sizes or colors present in the closet
export function distinctValues<T extends string>(
  values: (T | null | undefined)[],
): T[] {
  const unique = new Set<T>();
  for (const value of values) {
    if (value != null && value !== "") unique.add(value);
  }
  return Array.from(unique).sort();
}
