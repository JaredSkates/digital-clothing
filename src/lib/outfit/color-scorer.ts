import { COLOR_HARMONY_CONFIG as CFG } from "@/config/weights";
import type { ColorHarmonyOptions, ColorScoreResult, Outfit } from "@/types";
import {
    applyColorAdjustments,
    clamp01,
    getBaseScheme,
    getHueClusters,
    prepareOutfit,
    round2,
    separateAchromatics,
    sumDeltas,
} from "@/utils/scoring/color-helper";

export { getHueClusters, prepareOutfit } from "@/utils/scoring/color-helper";

export function scoreColorHarmony(
  outfit: Outfit,
  options: ColorHarmonyOptions = {},
): ColorScoreResult {
  const preparedOutfit = prepareOutfit(outfit);

  if (preparedOutfit.length < 2) {
    return {
      score: null,
      scheme: null,
      notes: [],
      breakdown: {
        base: 0,
        adjustments: [],
        clusters: [],
        achromatic: [],
        chromatic: [],
      },
    };
  }

  // 1. split achromatics and chromatics
  const { achromatics, chromatics } = separateAchromatics(preparedOutfit);

  // 2. cluster chromatic hues
  const clusters = getHueClusters(chromatics);

  // 3. name the scheme and get the base score
  const notes: string[] = [];
  const { scheme, base } = getBaseScheme(
    clusters,
    achromatics,
    chromatics,
    notes,
  );
  const adjustments = applyColorAdjustments(
    preparedOutfit,
    clusters.length,
    achromatics.length > 0,
    options,
    notes,
  );

  // 5. result (bonuses are capped, penalties are not)
  const score = clamp01(
    round2(base + Math.min(sumDeltas(adjustments), CFG.adjust.maxBonus)),
  );

  return {
    score,
    scheme,
    notes,
    breakdown: {
      base: round2(base),
      adjustments,
      clusters,
      achromatic: achromatics.map((piece) => piece.item.category),
      chromatic: chromatics.map((piece) => piece.item.category),
    },
  };
}
