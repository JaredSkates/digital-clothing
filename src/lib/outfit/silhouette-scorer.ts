import { Outfit, SilhouetteResult } from "@/types";
import {
    getLowerBulk,
    getOutfitShape,
    getUpperBulk,
    hasValidGarments,
} from "@/utils/scoring/silhouette-helper";

export function getSilhouetteScore(outfit: Outfit): SilhouetteResult {
  if (!hasValidGarments(outfit)) {
    return { score: 0, shape: "balanced", notes: ["Incomplete outfit"] };
  }

  const distance = Math.abs(getUpperBulk(outfit) - getLowerBulk(outfit));
  const shape = getOutfitShape(outfit);
  const notes: string[] = [];

  // Base balance: 0.5 buffer before deducting 15% per bulk unit
  let score = 1 - Math.max(0, distance - 0.5) * 0.15;

  const { top, bottom } = outfit;

  if (top && bottom) {
    // Cropped top + fuller bottom
    if (
      top.length === "cropped" &&
      (bottom.silhouette === "wide-leg" ||
        bottom.silhouette === "a-line" ||
        bottom.fit === "relaxed")
    ) {
      score += 0.1;
      notes.push("Strong rule-of-thirds proportion");
    }

    // Oversized/boxy top + skinny/slim/tapered bottom
    if (
      (top.fit === "oversized" || top.fit === "boxy") &&
      (bottom.fit === "skinny" ||
        bottom.fit === "slim" ||
        bottom.silhouette === "tapered")
    ) {
      score += 0.12;
      notes.push("Balanced big-over-slim contrast");
    }

    // Classic Slim-Over-Wide: Fitted/slim top + wide-leg or A-line bottom
    if (
      (top.fit === "skinny" || top.fit === "slim") &&
      (bottom.silhouette === "wide-leg" || bottom.silhouette === "a-line")
    ) {
      score += 0.25;
      notes.push("Intentional slim-over-wide proportion");
    }

    // Long top over wide/flared bottom
    if (
      (top.length === "knee" || top.length === "midi") &&
      (bottom.silhouette === "wide-leg" || bottom.silhouette === "a-line")
    ) {
      score -= 0.15;
      notes.push("Long top over wide/flared bottom can overwhelm proportions");
    }
  }

  if (notes.length === 0) {
    if (shape === "balanced") {
      notes.push("Well-balanced upper and lower proportions");
    } else if (shape === "top-heavy") {
      notes.push("More volume on top");
    } else {
      notes.push("More volume on bottom");
    }
  }

  return {
    score: Number(Math.max(0, Math.min(1, score)).toFixed(2)),
    shape,
    notes,
  };
}
