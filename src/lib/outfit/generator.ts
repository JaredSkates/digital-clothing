import { TOP_K } from "@/constants/closet";
import type {
    CategorizedCloset,
    ClosetItemType,
    OccasionProfile,
    Outfit,
    ScoredOutfit,
} from "@/types";
import type { ForecastDetails } from "../../types/weather";
import {
    getOuterwearOptions,
    groupByCategory,
    hasRequiredItems,
    isNotBannedItem,
    isNotBannedSubCategory,
    matchesFormality,
    matchesStyles,
} from "../../utils/scoring/outfit-helper";
import { OutfitContext, scoreOutfit } from "./outfit-scorer";
interface PoolCandidate {
  outfit: ScoredOutfit;
  selectionScore: number;
}
/* ------------------------------- 1. PREPARE ------------------------------- */

export function filterEligibleItems(
  items: ClosetItemType[],
  { occasion }: OutfitContext,
) {
  return items.filter(
    (item) =>
      isNotBannedSubCategory(item, occasion) &&
      isNotBannedItem(item, occasion) &&
      matchesFormality(item, occasion) &&
      matchesStyles(item, occasion),
  );
}

function buildCoreOutfits(closet: CategorizedCloset): Outfit[] {
  const coreOutfits: Outfit[] = [];
  for (const top of closet.top) {
    for (const bottom of closet.bottom) {
      coreOutfits.push({ top, bottom });
    }
  }
  for (const onePiece of closet.onePiece) {
    coreOutfits.push({ onePiece });
  }
  return coreOutfits;
}

export function generateOutfits(
  closet: CategorizedCloset,
  context: OutfitContext,
): Outfit[] {
  if (!hasRequiredItems(closet)) return [];

  const outerwearOptions = getOuterwearOptions(
    closet.outerwear,
    context.weather,
  );
  const footwearOptions =
    closet.footwear.length > 0 ? closet.footwear : [undefined];

  return buildCoreOutfits(closet).flatMap((coreOutfit) =>
    footwearOptions.flatMap((footwear) =>
      outerwearOptions.map((outerwear) => ({
        ...coreOutfit,
        ...(footwear && { footwear }),
        ...(outerwear && { outerwear }),
      })),
    ),
  );
}

/* ------------------------------- 2. SCORE --------------------------------- */

export function scoreCandidateOutfits(
  items: ClosetItemType[],
  occasion: OccasionProfile,
  weather?: ForecastDetails,
) {
  const context: OutfitContext = { weather, occasion };
  const eligibleItems = filterEligibleItems(items, context);
  if (eligibleItems.length === 0) return [];

  const closet = groupByCategory(eligibleItems);

  return generateOutfits(closet, context)
    .map((outfit) => scoreOutfit(outfit, context))
    .filter((candidate) => candidate.score !== null);
}

/* ------------------------------- 3. SELECT WINNER --------------------------------- */

export function getRecommendationPool(scored: ScoredOutfit[]): PoolCandidate[] {
  return scored
    .map((outfit) => ({
      outfit,
      selectionScore: outfit.score * 100 + (Math.random() - 0.5) * 5,
    }))
    .sort((a, b) => b.selectionScore - a.selectionScore)
    .slice(0, TOP_K);
}

function pickFromPool(
  pool: {
    outfit: ScoredOutfit;
    selectionScore: number;
  }[],
): ScoredOutfit {
  const lowestScore = pool[pool.length - 1].selectionScore;

  // Square the score gap so better outfits get picked more often, while weaker ones still have a small shot
  const chances = pool.map((entry) => {
    const lead = Math.max(1, entry.selectionScore - lowestScore + 1);
    return lead * lead;
  });

  const totalChances = chances.reduce((sum, chance) => sum + chance, 0);
  let randomPick = Math.random() * totalChances;

  for (let i = 0; i < pool.length; i++) {
    randomPick -= chances[i];
    if (randomPick <= 0) return pool[i].outfit;
  }

  return pool[0].outfit;
}

/* --------------------------------- PUBLIC ---------------------------------- */

export function recommendBestOutfit(
  clothes: ClosetItemType[],
  occasion: OccasionProfile,
  weather?: ForecastDetails,
): ScoredOutfit | null {
  const scoredOutfits = scoreCandidateOutfits(clothes, occasion, weather);
  if (scoredOutfits.length === 0) return null;

  // group the best and pick one
  const bestPool = getRecommendationPool(scoredOutfits);
  return pickFromPool(bestPool);
}
