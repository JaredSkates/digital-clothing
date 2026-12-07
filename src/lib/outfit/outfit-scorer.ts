import { OUTFIT_SCORE_WEIGHTS } from "@/config/weights";
import {
  scoreFormalityPreference,
  scoreStylePreference,
} from "@/lib/outfit/helpers/outfit-helper";
import type {
  OccasionProfile,
  Outfit,
  OutfitScoreBreakdown,
  ScoredOutfit,
} from "@/types";
import { ForecastDetails } from "@/types/weather";
import { scoreColorHarmony } from "./color-scorer";
import { scoreMaterialCompatibility } from "./material-scorer";
import { getSilhouetteScore } from "./silhouette-scorer";
import { scoreWeatherProtection } from "./weather-scorer";

export type OutfitContext = {
  occasion: OccasionProfile;
  weather?: ForecastDetails;
};

export function calculateWeightedScore(
  breakdown: OutfitScoreBreakdown,
): number {
  let total = 0;
  // Missing scores are skipped, so only available scores affect the final result.
  let totalWeight = 0;

  for (const [key, weight] of Object.entries(OUTFIT_SCORE_WEIGHTS)) {
    const entry = breakdown[key as keyof typeof OUTFIT_SCORE_WEIGHTS];

    if (entry === null || entry === undefined) continue;

    const numericScore = typeof entry === "number" ? entry : entry.score;
    if (numericScore === null || numericScore === undefined) continue;

    total += numericScore * weight;
    totalWeight += weight;
  }

  if (totalWeight === 0) return 0;

  return total / totalWeight;
}

/* --------------------------------- PUBLIC ---------------------------------- */

export function scoreOutfit(
  outfit: Outfit,
  context: OutfitContext,
): ScoredOutfit {
  const preferredFormalities = context.occasion.preferredFormalities ?? [];
  const preferredStyles = context.occasion.preferredStyles ?? [];

  const breakdown = {
    styleRelevance: scoreStylePreference(
      outfit,
      preferredStyles,
      (item) => item.styles,
    ),
    formality: scoreFormalityPreference(outfit, preferredFormalities),
    weatherProtection: scoreWeatherProtection(outfit, context.weather),
    colorHarmony: scoreColorHarmony(outfit),
    silhouette: getSilhouetteScore(outfit),
    materialCompatibility: scoreMaterialCompatibility(outfit),
  };
  return {
    outfit,
    breakdown,
    score: calculateWeightedScore(breakdown),
  };
}
