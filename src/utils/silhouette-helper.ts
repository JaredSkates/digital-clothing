import { SILHOUETTE_CONFIG as config } from "@/config/weights";
import { FITS } from "@/constants/closet";
import { CATEGORY_ATTRIBUTES } from "@/constants/presets";
import {
  ClosetItemType,
  GarmentTypes,
  Length,
  Material,
  Outfit,
  SilhouetteShape,
} from "@/types";

const LONG_OUTERWEAR_LENGTHS: ReadonlySet<Length> = new Set([
  "knee",
  "midi",
  "ankle",
  "full",
]);

// ----------------------- OUTFIT GARMENTS -----------------------

export function getOutfitGarments(outfit: Outfit): ClosetItemType[] {
  return [outfit.top, outfit.bottom, outfit.onePiece, outfit.outerwear].filter(
    (item): item is ClosetItemType => Boolean(item),
  );
}

export function hasValidGarments(outfit: Outfit): boolean {
  const garments = getOutfitGarments(outfit);

  if (garments.length === 0) return false;
  if (garments.some((item) => !item.fit)) return false;

  const hasUpper = Boolean(outfit.onePiece || outfit.top);
  const hasLower = Boolean(outfit.onePiece || outfit.bottom);

  return hasUpper && hasLower;
}

// ----------------------- CLOTHING BULK -----------------------

function getMaterialModifier(item: ClosetItemType): number {
  const list: Material[] = item.materials ?? [];

  if (list.length === 0) return 0;

  // Average the fabric weights so a cotton/wool blend gets a balanced score
  const total = list.reduce(
    (sum, mat) => sum + (config.materialVolume[mat] ?? 0),
    0,
  );
  return total / list.length;
}

export function getBulk(item: ClosetItemType, slot?: GarmentTypes): number {
  const rules = slot ? CATEGORY_ATTRIBUTES[slot] : undefined;

  const validFit =
    item.fit && (!rules || rules.fits.includes(item.fit))
      ? item.fit
      : "regular";
  const fitScore = FITS.indexOf(validFit);

  const validSilhouette =
    item.silhouette && (!rules || rules.silhouettes.includes(item.silhouette))
      ? item.silhouette
      : undefined;
  const silhouetteScore = validSilhouette
    ? (config.silhouetteVolume[validSilhouette] ?? 0)
    : 0;

  const validLength =
    item.length && (!rules || rules.lengths.includes(item.length))
      ? item.length
      : undefined;
  const lengthScore = validLength ? (config.lengthVolume[validLength] ?? 0) : 0;

  const materialScore = getMaterialModifier(item);

  return Math.max(0, fitScore + silhouetteScore + lengthScore + materialScore);
}

export function getUpperBulk(outfit: Outfit): number {
  const top = outfit.top ? getBulk(outfit.top, "top") : 0;
  const onePiece = outfit.onePiece ? getBulk(outfit.onePiece, "onePiece") : 0;
  const outer = outfit.outerwear ? getBulk(outfit.outerwear, "outerwear") : 0;

  if (outfit.onePiece) {
    if (!outfit.outerwear) return onePiece;

    return onePiece + outer * config.layering.extraPieceWeight;
  }

  if (outfit.top && outfit.outerwear) {
    const bigger = Math.max(top, outer);
    const smaller = Math.min(top, outer);

    return bigger + smaller * config.layering.extraPieceWeight;
  }

  return top || outer;
}

export function getLowerBulk(outfit: Outfit): number {
  let lowerBulk = outfit.onePiece
    ? getBulk(outfit.onePiece, "onePiece")
    : outfit.bottom
      ? getBulk(outfit.bottom, "bottom")
      : 0;

  // If wearing a long coat (knee to full), it visually anchors the lower half too
  if (
    outfit.outerwear?.length &&
    LONG_OUTERWEAR_LENGTHS.has(outfit.outerwear.length)
  ) {
    lowerBulk +=
      getBulk(outfit.outerwear, "outerwear") *
      config.layering.longOuterwearLowerWeight;
  }

  return lowerBulk;
}

// ----------------------- OUTFIT SHAPE -----------------------

export function getOutfitShape(outfit: Outfit): SilhouetteShape {
  const difference = getUpperBulk(outfit) - getLowerBulk(outfit);

  if (difference > config.thresholds.shapeDiff) return "top-heavy";
  if (difference < -config.thresholds.shapeDiff) return "bottom-heavy";

  return "balanced";
}
