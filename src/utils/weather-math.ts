import { BODY_WARMTH_WEIGHTS } from "@/config/weights";
import { FREEZING, SCORCHING } from "@/constants/closet";
import type { ClosetItemType, Outfit, RegionValues } from "@/types";

export function findTargetWarmth(feelsLike: number): number {
  if (feelsLike >= 85) return 1;
  if (feelsLike >= 65) return 2;
  if (feelsLike >= 45) return 3;
  if (feelsLike >= 30) return 4;
  return 5;
}

export function findTargetRain(rainAmount: number): number {
  if (rainAmount === 0) return 0;
  if (rainAmount < 2.5) return 1;
  if (rainAmount < 10) return 2;
  return 3;
}

// Wind speed is measured in miles per hour.
export function findTargetWind(windSpeed: number): number {
  if (windSpeed < 9) return 0;
  if (windSpeed < 16) return 1;
  if (windSpeed < 23) return 2;
  return 3;
}

export function getWeatherWeights(
  rainMm: number,
  windMph: number,
  feelsLike: number,
) {
  const rainLevel = rainMm >= 10 ? 3 : rainMm >= 2.5 ? 2 : rainMm > 0 ? 1 : 0;
  const windLevel = windMph >= 23 ? 2 : windMph >= 9 ? 1 : 0;
  const badWeather = rainLevel + windLevel;

  if (badWeather === 0) return { warmth: 1, rain: 0, wind: 0 };

  const isExtremeTemp = feelsLike <= FREEZING || feelsLike >= SCORCHING;
  const weatherShare = rainLevel > 0 ? 0.65 : isExtremeTemp ? 0.35 : 0.6;

  return {
    warmth: 1 - weatherShare,
    rain: weatherShare * (rainLevel / badWeather),
    wind: weatherShare * (windLevel / badWeather),
  };
}

export function scoreWarmthDifference(
  actual: number,
  target: number,
  feelsLike: number,
): number {
  // Cold weather: meet the minimum warmth requirement.
  if (feelsLike <= 40) {
    return Math.min(1, actual / target);
  }

  // Hot weather: stay below the maximum desired warmth.
  if (target <= 1) {
    return actual <= target ? 1 : target / actual;
  }

  // Moderate weather: stay close to the target.
  return Math.max(0, 1 - Math.abs(actual - target) / 5);
}

export function scoreRegions(
  actual: RegionValues,
  target: number,
  isWarmth: boolean,
  weights: RegionValues = BODY_WARMTH_WEIGHTS,
  feelsLike: number,
): number {
  if (target === 0 && !isWarmth) return 1;

  const score = (value: number) =>
    isWarmth
      ? scoreWarmthDifference(value, target, feelsLike)
      : Math.min(value / target, 1);

  return (
    score(actual.upperBody) * weights.upperBody +
    score(actual.lowerBody) * weights.lowerBody +
    score(actual.feet) * weights.feet
  );
}

export function getWarmth(outfit: Outfit): RegionValues {
  const warmth = (item?: ClosetItemType) => item?.warmth ?? 0;

  return {
    upperBody:
      warmth(outfit.top) +
      warmth(outfit.outerwear) +
      warmth(outfit.onePiece) * 0.6,
    lowerBody: warmth(outfit.bottom) + warmth(outfit.onePiece) * 0.4,
    feet: warmth(outfit.footwear),
  };
}

type ProtectionKey = "windResistance" | "waterResistance";

export function getProtectionValues(
  outfit: Outfit,
  key: ProtectionKey,
): RegionValues {
  const value = (item: ClosetItemType | undefined) => item?.[key] ?? 0;

  return {
    upperBody: value(outfit.outerwear) + value(outfit.top ?? outfit.onePiece),
    lowerBody: value(outfit.bottom ?? outfit.onePiece),
    feet: value(outfit.footwear),
  };
}

export function getWeatherPenaltyMultiplier(
  outfit: Outfit,
  rainVolume: number,
  feelsLike: number,
): number {
  let multiplier = 1;
  const items = [
    outfit.top,
    outfit.bottom,
    outfit.onePiece,
    outfit.outerwear,
    outfit.footwear,
  ].filter((item): item is ClosetItemType => Boolean(item));

  // Penalize heavy winter outerwear (warmth >= 4) in mild/warm weather (>= 55°F).
  if (feelsLike >= 55 && (outfit.outerwear?.warmth ?? 0) >= 4) {
    multiplier *= 0.65;
  }

  // penalize for when its super cold and missing or light outerwear
  if (feelsLike <= 30 && (!outfit.outerwear || outfit.outerwear.warmth < 3)) {
    multiplier *= 0.65;
  }

  // penalize wearing boots during hot weather (sweat getting trapped)
  if (feelsLike >= 80 && outfit.footwear?.subCategory === "boots") {
    multiplier *= 0.65;
  }

  // if raining
  if (rainVolume > 0) {
    // Penalize water-sensitive materials (wool/suede) in rain.
    const hasDelicateOuter = items.some(
      (item) =>
        (item.material === "wool" || item.material === "suede") &&
        (item.category === "outerwear" || item.category === "footwear"),
    );
    if (hasDelicateOuter) {
      multiplier *= 0.7;
    }

    // Penalize having zero meaningful upper-body rain protection when raining.
    const upperWaterRes =
      (outfit.outerwear?.waterResistance ?? 0) +
      (outfit.top?.waterResistance ?? outfit.onePiece?.waterResistance ?? 0);
    if (upperWaterRes === 0) {
      multiplier *= rainVolume >= 2.5 ? 0.65 : 0.85;
    }
  }

  return multiplier;
}
