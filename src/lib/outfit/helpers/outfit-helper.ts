import { COLD_POINT, FORMALITIES } from "@/constants/closet";
import type {
  CategorizedCloset,
  ClosetItemType,
  Formality,
  OccasionProfile,
  Outfit,
} from "@/types";
import type { ForecastDetails } from "@/types/weather";

// ============================ OCCASION ITEM FILTERS ============================

const getRank = (f: Formality) => FORMALITIES.indexOf(f);

export function isNotBannedSubCategory(
  item: ClosetItemType,
  profile: OccasionProfile,
): boolean {
  return !profile.bannedSubCategories?.includes(item.subCategory);
}

export function isNotBannedItem(
  item: ClosetItemType,
  profile: OccasionProfile,
): boolean {
  return !profile.bannedItemIds?.includes(item.id);
}

export function matchesStyles(
  item: ClosetItemType,
  profile: OccasionProfile,
): boolean {
  // Only act as a hard filter when strict is enabled or when styles are specified
  if (
    !profile.strict ||
    item.category === "outerwear" ||
    !profile.preferredStyles.length
  ) {
    return true;
  }

  // Untagged items cannot satisfy a strict style requirement
  if (!item.styles.length) return false;

  return item.styles.some((style) => profile.preferredStyles.includes(style));
}

export function matchesFormality(
  item: ClosetItemType,
  profile: OccasionProfile,
): boolean {
  if (
    !profile.strict ||
    item.category === "outerwear" ||
    !profile.preferredFormalities.length
  ) {
    return true;
  }

  const targets = profile.preferredFormalities.map(getRank);
  const min = Math.min(...targets);
  const max = Math.max(...targets);

  return item.formalities.some((formality) => {
    const rank = getRank(formality);
    return rank >= min && rank <= max;
  });
}

// ============================ OUTFIT STRUCTURE AND SCORING ============================

export function groupByCategory(items: ClosetItemType[]): CategorizedCloset {
  const groups: CategorizedCloset = {
    top: [],
    bottom: [],
    onePiece: [],
    outerwear: [],
    footwear: [],
    accessory: [],
  };

  for (const item of items) {
    groups[item.category].push(item);
  }

  return groups;
}
// An outfit needs either a top/bottom pair or a one-piece item.
export function hasRequiredItems(closet: CategorizedCloset): boolean {
  return (
    (closet.top.length > 0 && closet.bottom.length > 0) ||
    closet.onePiece.length > 0
  );
}

export function listOutfitItems(outfit: Outfit): ClosetItemType[] {
  return Object.values(outfit).filter(
    (item): item is ClosetItemType =>
      item != null && item.category !== "accessory",
  );
}

export function scoreStylePreference(
  outfit: Outfit,
  preferredValues: string[],
  getValues: (item: ClosetItemType) => string[],
): number | null {
  if (preferredValues.length === 0) return null;

  const itemsWithMetadata = listOutfitItems(outfit)
    .map(getValues)
    .filter((values) => values.length > 0);

  if (itemsWithMetadata.length === 0) return 0.5;

  const matchingItems = itemsWithMetadata.filter((values) =>
    values.some((value) => preferredValues.includes(value)),
  );

  return matchingItems.length / itemsWithMetadata.length;
}

export function scoreFormalityPreference(
  outfit: Outfit,
  preferred: Formality[],
): number | null {
  if (preferred.length === 0) return null;
  const max = FORMALITIES.length - 1;
  const targets = preferred.map(getRank);

  const scores = listOutfitItems(outfit)
    .flatMap((item) => item.formalities.map(getRank))
    .map((r) => 1 - Math.min(...targets.map((t) => Math.abs(r - t))) / max);

  if (scores.length === 0) return null;
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}

// ============================ OUTERWEAR OPTIONS ============================

export function needsOuterwear(weather?: ForecastDetails): boolean | null {
  if (!weather) return null;

  const cold = weather.feelsLike < COLD_POINT;
  const wet = Math.max(weather.rainVolume ?? 0, weather.snowVolume ?? 0) > 0;

  return cold || wet;
}

export function getOuterwearOptions(
  outerwear: ClosetItemType[],
  weather?: ForecastDetails,
): (ClosetItemType | undefined)[] {
  if (outerwear.length === 0) return [undefined];

  if (needsOuterwear(weather)) {
    return [undefined, ...outerwear];
  }

  return [undefined, ...outerwear.filter(isLightLayer)];
}

const isLightLayer = (i: ClosetItemType) =>
  i.category === "outerwear" &&
  i.warmth <= 1 &&
  i.windResistance === 0 &&
  i.waterResistance === 0;
