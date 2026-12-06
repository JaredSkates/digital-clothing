import type { Material, Outfit } from "@/types";
import { getMaterialPairScores } from "@/utils/scoring/material-helper";
import { listOutfitItems } from "@/utils/scoring/outfit-helper";

/**
 * Scores material cohesion from known garment pairs (0 to 1).
 * Unknown and "other" materials are ignored; unlisted pairs stay neutral.
 * Returns null when fewer than two garments have a known material.
 */
export function scoreMaterialCompatibility(outfit: Outfit): number | null {
  const materialsByGarment = listOutfitItems(outfit)
    .map((item) =>
      (item.materials ?? []).filter(
        (material): material is Exclude<Material, "other"> =>
          material !== "other",
      ),
    )
    .filter((materials) => materials.length > 0);
  const pairScores = getMaterialPairScores(materialsByGarment);

  if (pairScores.length === 0) return null;

  const average =
    pairScores.reduce((total, score) => total + score, 0) / pairScores.length;

  return Number(average.toFixed(2));
}
