import { MATERIAL_COMPATIBILITY_CONFIG } from "@/config/weights";
import type { Material, MaterialPair, MaterialPairScore } from "@/types";

// ============================ MATERIAL PAIR COMPATIBILITY ============================

export function scoreMaterialPair(first: Material, second: Material): number {
  if (first === second) {
    return MATERIAL_COMPATIBILITY_CONFIG.sameMaterialScore;
  }

  const key = (
    first < second ? `${first}|${second}` : `${second}|${first}`
  ) as MaterialPair;

  return (
    MATERIAL_COMPATIBILITY_CONFIG.pairScores[key] ??
    MATERIAL_COMPATIBILITY_CONFIG.neutralScore
  );
}

// ============================ GARMENT PAIR SCORING ============================

export function getMaterialPairScores(
  materials: Material[][],
): MaterialPairScore[] {
  const pairScores: MaterialPairScore[] = [];

  for (let firstIndex = 0; firstIndex < materials.length; firstIndex++) {
    for (
      let secondIndex = firstIndex + 1;
      secondIndex < materials.length;
      secondIndex++
    ) {
      for (const a of materials[firstIndex]) {
        for (const b of materials[secondIndex]) {
          pairScores.push({ a, b, score: scoreMaterialPair(a, b) });
        }
      }
    }
  }

  return pairScores;
}
