import {
  CATEGORIES,
  FITS,
  FORMALITIES,
  LENGTHS,
  MATERIALS,
  SILHOUETTES,
  STYLES,
  SUB_CATEGORIES,
  WARMTH_LEVELS,
  WEATHER_RESISTANCE_LEVELS,
} from "@/constants/closet";
import type {
  Category,
  Fit,
  Formality,
  Length,
  Material,
  Silhouette,
  Style,
  SubCategory,
  WeatherResistance,
  ClosetItemUpdate,
  CreateClosetItemInput,
} from "@/types";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isOneOf<T extends readonly string[]>(
  value: unknown,
  values: T,
): value is T[number] {
  return typeof value === "string" && values.includes(value);
}

function isStringArray<T extends readonly string[]>(
  value: unknown,
  values: T,
): value is T[number][] {
  return Array.isArray(value) && value.every((entry) => isOneOf(entry, values));
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isOptionalEnum<T extends readonly string[]>(
  value: unknown,
  values: T,
): value is T[number] | null | undefined {
  return value === undefined || value === null || isOneOf(value, values);
}

function isCategory(value: unknown): value is Category {
  return isOneOf(value, CATEGORIES);
}

function isSubCategory(
  category: Category,
  value: unknown,
): value is SubCategory {
  return (
    typeof value === "string" &&
    (SUB_CATEGORIES[category] as readonly string[]).includes(value)
  );
}

function isWarmth(value: unknown): value is CreateClosetItemInput["warmth"] {
  return (
    typeof value === "number" &&
    WARMTH_LEVELS.some((level) => level.value === value)
  );
}

function isResistance(value: unknown): value is WeatherResistance {
  return (
    typeof value === "number" &&
    WEATHER_RESISTANCE_LEVELS.some((level) => level.value === value)
  );
}

function isMaterials(value: unknown): value is Material[] | null | undefined {
  return (
    value === undefined ||
    value === null ||
    (Array.isArray(value) &&
      value.length <= 2 &&
      value.every((entry) => isOneOf(entry, MATERIALS)))
  );
}

function isFormalityArray(
  value: unknown,
): value is Formality[] | undefined {
  return value === undefined || isStringArray(value, FORMALITIES);
}

function isStyleArray(value: unknown): value is Style[] | undefined {
  return value === undefined || isStringArray(value, STYLES);
}

function isCreateInput(value: Record<string, unknown>): boolean {
  if (
    typeof value.name !== "string" ||
    !value.name.trim() ||
    typeof value.imgUri !== "string" ||
    !value.imgUri.trim() ||
    !isCategory(value.category) ||
    !isSubCategory(value.category, value.subCategory) ||
    typeof value.colorHex !== "string" ||
    !value.colorHex.trim() ||
    !isWarmth(value.warmth) ||
    !isMaterials(value.materials) ||
    (!isNullableString(value.size) && value.size !== undefined) ||
    !isOptionalEnum(value.fit, FITS) ||
    !isOptionalEnum(value.silhouette, SILHOUETTES) ||
    !isOptionalEnum(value.length, LENGTHS) ||
    !isFormalityArray(value.formalities) ||
    !isStyleArray(value.styles) ||
    (value.waterResistance !== undefined &&
      !isResistance(value.waterResistance)) ||
    (value.windResistance !== undefined && !isResistance(value.windResistance))
  ) {
    return false;
  }
  return true;
}

export function parseCreateClosetItemInput(
  value: unknown,
): CreateClosetItemInput | null {
  if (!isRecord(value) || !isCreateInput(value)) return null;

  const category = value.category as Category;
  return {
    name: (value.name as string).trim(),
    imgUri: (value.imgUri as string).trim(),
    category,
    subCategory: value.subCategory as SubCategory,
    colorHex: (value.colorHex as string).trim(),
    warmth: value.warmth as CreateClosetItemInput["warmth"],
    ...(value.materials !== undefined
      ? { materials: value.materials as Material[] | null }
      : {}),
    ...(value.size !== undefined ? { size: value.size as string | null } : {}),
    ...(value.fit !== undefined ? { fit: value.fit as Fit | null } : {}),
    ...(value.silhouette !== undefined
      ? { silhouette: value.silhouette as Silhouette | null }
      : {}),
    ...(value.length !== undefined
      ? { length: value.length as Length | null }
      : {}),
    ...(value.formalities !== undefined
      ? { formalities: value.formalities as Formality[] }
      : {}),
    ...(value.styles !== undefined ? { styles: value.styles as Style[] } : {}),
    ...(value.waterResistance !== undefined
      ? { waterResistance: value.waterResistance as WeatherResistance }
      : {}),
    ...(value.windResistance !== undefined
      ? { windResistance: value.windResistance as WeatherResistance }
      : {}),
  };
}

export function parseClosetItemUpdate(value: unknown): ClosetItemUpdate | null {
  if (!isRecord(value)) return null;
  const allowedFields = new Set([
    "name",
    "imgUri",
    "category",
    "subCategory",
    "colorHex",
    "materials",
    "size",
    "fit",
    "silhouette",
    "length",
    "waterResistance",
    "windResistance",
    "formalities",
    "styles",
    "warmth",
    "wornCount",
  ]);
  if (
    Object.keys(value).length === 0 ||
    Object.keys(value).some((key) => !allowedFields.has(key))
  ) {
    return null;
  }

  const allSubCategories = Object.values(SUB_CATEGORIES).flat();
  if (
    (value.name !== undefined &&
      (typeof value.name !== "string" || !value.name.trim())) ||
    (value.imgUri !== undefined &&
      (typeof value.imgUri !== "string" || !value.imgUri.trim())) ||
    (value.category !== undefined && !isCategory(value.category)) ||
    (value.subCategory !== undefined &&
      !isOneOf(value.subCategory, allSubCategories)) ||
    (value.colorHex !== undefined &&
      (typeof value.colorHex !== "string" || !value.colorHex.trim())) ||
    (value.warmth !== undefined && !isWarmth(value.warmth)) ||
    (value.materials !== undefined && !isMaterials(value.materials)) ||
    (value.size !== undefined && !isNullableString(value.size)) ||
    (value.fit !== undefined && !isOptionalEnum(value.fit, FITS)) ||
    (value.silhouette !== undefined &&
      !isOptionalEnum(value.silhouette, SILHOUETTES)) ||
    (value.length !== undefined && !isOptionalEnum(value.length, LENGTHS)) ||
    (value.formalities !== undefined &&
      !isStringArray(value.formalities, FORMALITIES)) ||
    (value.styles !== undefined && !isStringArray(value.styles, STYLES)) ||
    (value.wornCount !== undefined &&
      (typeof value.wornCount !== "number" ||
        !Number.isInteger(value.wornCount) ||
        value.wornCount < 0)) ||
    (value.waterResistance !== undefined &&
      !isResistance(value.waterResistance)) ||
    (value.windResistance !== undefined &&
      !isResistance(value.windResistance))
  ) {
    return null;
  }

  const update: ClosetItemUpdate = {};
  if (value.name !== undefined) update.name = (value.name as string).trim();
  if (value.imgUri !== undefined) update.imgUri = (value.imgUri as string).trim();
  if (value.category !== undefined) update.category = value.category as Category;
  if (value.subCategory !== undefined) {
    update.subCategory = value.subCategory as SubCategory;
  }
  if (value.colorHex !== undefined) {
    update.colorHex = (value.colorHex as string).trim();
  }
  if (value.warmth !== undefined) {
    update.warmth = value.warmth as CreateClosetItemInput["warmth"];
  }
  if (value.materials !== undefined) {
    update.materials = value.materials as Material[] | null;
  }
  if (value.size !== undefined) update.size = value.size as string | null;
  if (value.fit !== undefined) update.fit = value.fit as Fit | null;
  if (value.silhouette !== undefined) {
    update.silhouette = value.silhouette as Silhouette | null;
  }
  if (value.length !== undefined) update.length = value.length as Length | null;
  if (value.formalities !== undefined) {
    update.formalities = value.formalities as Formality[];
  }
  if (value.styles !== undefined) update.styles = value.styles as Style[];
  if (value.wornCount !== undefined) {
    update.wornCount = value.wornCount as number;
  }
  if (value.waterResistance !== undefined) {
    update.waterResistance = value.waterResistance as WeatherResistance;
  }
  if (value.windResistance !== undefined) {
    update.windResistance = value.windResistance as WeatherResistance;
  }
  return update;
}
