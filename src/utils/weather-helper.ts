import { BODY_WARMTH_WEIGHTS } from "@/config/weights";
import { FREEZING, SCORCHING } from "@/constants/closet";
import type { ClosetItemType, Outfit, RegionValues } from "@/types";

// ============================ WEATHER TARGETS ============================

export function findTargetWarmth(feelsLike: number): number {
  if (feelsLike >= 85) return 1; // Hot (85°F+)
  if (feelsLike >= 75) return 2; // Warm (75°F–84°F)
  if (feelsLike >= 55) return 3; // Mild (55°F–74°F)
  if (feelsLike >= 45) return 4; // Cool (45°F–54°F)
  return 5; // Cold (< 45°F)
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

// ============================ WEATHER SCORING WEIGHTS ============================

export function getWeatherWeights(
  rainMm: number,
  windMph: number,
  feelsLike: number,
  snowMm = 0,
) {
  const rainLevel = findTargetRain(rainMm);
  const snowLevel = findTargetRain(snowMm);
  const windLevel = findTargetWind(windMph);
  const precipitationLevel = Math.max(rainLevel, snowLevel);
  const badWeather = precipitationLevel + windLevel;

  if (badWeather === 0) return { warmth: 1, rain: 0, wind: 0 };

  const isExtremeTemp = feelsLike <= FREEZING || feelsLike >= SCORCHING;
  const weatherShare =
    rainLevel > 0
      ? 0.65
      : snowLevel > 0
        ? isExtremeTemp
          ? 0.35
          : 0.5
        : isExtremeTemp
          ? 0.35
          : 0.6;

  return {
    warmth: 1 - weatherShare,
    rain: weatherShare * (precipitationLevel / badWeather),
    wind: weatherShare * (windLevel / badWeather),
  };
}

// ============================ REGIONAL SCORING ============================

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

// ============================ OUTFIT WEATHER VALUES ============================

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

// ============================ WEATHER PENALTIES ============================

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

  if (feelsLike >= 55 && (outfit.outerwear?.warmth ?? 0) >= 4) {
    multiplier *= 0.75;
  }

  if (feelsLike <= 30 && (!outfit.outerwear || outfit.outerwear.warmth < 3)) {
    multiplier *= 0.6;
  }

  // penalize wearing boots during hot weather (sweat getting trapped)
  if (feelsLike >= 80 && outfit.footwear?.subCategory === "boots") {
    multiplier *= 0.8;
  }

  // if raining
  if (rainVolume >= 2.5) {
    // Penalize water-sensitive materials (wool/suede) in rain.
    const hasDelicateOuter = items.some(
      (item) =>
        (item.materials?.includes("wool") ||
          item.materials?.includes("suede")) &&
        (item.category === "outerwear" || item.category === "footwear"),
    );
    if (hasDelicateOuter) multiplier *= 0.85;
  }

  if (rainVolume >= 3 && (outfit.outerwear?.waterResistance ?? 0) < 2) {
    multiplier *= 0.7;
  }

  return multiplier;
}
