import { getMaterialPairScores } from "@/lib/outfit/helpers/material-helper";
import { listOutfitItems } from "@/lib/outfit/helpers/outfit-helper";
import type {
  Material,
  MaterialPairScore,
  MaterialResult,
  Outfit,
} from "@/types";

const fmt = (m: string) => m.replaceAll("-", " ");
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());

function pairLabel(p: MaterialPairScore): string {
  return p.a === p.b
    ? `Two ${fmt(p.a)} pieces`
    : `${cap(fmt(p.a))} and ${fmt(p.b)}`;
}

export function scoreMaterialCompatibility(
  outfit: Outfit,
): MaterialResult | null {
  const materialsByGarment = listOutfitItems(outfit)
    .map((item) =>
      (item.materials ?? []).filter(
        (material): material is Exclude<Material, "other"> =>
          material !== "other",
      ),
    )
    .filter((materials) => materials.length > 0);
  const allPairs = getMaterialPairScores(materialsByGarment); // now MaterialPairScore[]

  if (allPairs.length === 0) return null;

  // The same pair can show up more than once (e.g. two cotton pieces), so keep one per pair
  const unique = [
    ...new Map(allPairs.map((p) => [[p.a, p.b].sort().join("|"), p])).values(),
  ];

  const average = allPairs.reduce((t, p) => t + p.score, 0) / allPairs.length;

  const low = unique
    .filter((p) => p.score < 0.5)
    .sort((x, y) => x.score - y.score)
    .slice(0, 2);
  const high = unique
    .filter((p) => p.score >= 0.8)
    .sort((x, y) => y.score - x.score);

  const notes: string[] = [];
  for (const p of low) notes.push(`${pairLabel(p)} don't pair well`);
  if (!low.length && high.length)
    notes.push(`${pairLabel(high[0])} work well together`);
  if (!notes.length) notes.push("No standout fabric pairings");

  return { score: Number(average.toFixed(2)), notes };
}
