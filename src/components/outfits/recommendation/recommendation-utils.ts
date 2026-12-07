import {
  getRecommendationPool,
  scoreCandidateOutfits,
} from "@/lib/outfit/generator";
import type { ClosetItemType, OccasionProfile, ScoredOutfit } from "@/types";
import type { ForecastDetails } from "@/types/weather";

export function getOutfitSignature(candidate: ScoredOutfit): string {
  return Object.values(candidate.outfit)
    .filter((item): item is ClosetItemType => Boolean(item))
    .map((item) => item.id)
    .sort()
    .join(":");
}

export function getTopRecommendations(
  closet: ClosetItemType[],
  occasion: OccasionProfile,
  weather?: ForecastDetails,
): { ranked: ScoredOutfit[]; closet: ClosetItemType[] } {
  const seen = new Set<string>();
  const uniqueCandidates = scoreCandidateOutfits(
    closet,
    occasion,
    weather,
  ).filter((candidate) => {
    const signature = getOutfitSignature(candidate);
    if (seen.has(signature)) return false;
    seen.add(signature);
    return true;
  });

  return {
    ranked: getRecommendationPool(uniqueCandidates).map(({ outfit }) => outfit),
    closet,
  };
}
