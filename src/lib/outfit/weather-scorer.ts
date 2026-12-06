import { BODY_WARMTH_WEIGHTS, PROTECTION_WEIGHTS } from "@/config/weights";
import {
  findTargetRain,
  findTargetWarmth,
  findTargetWind,
  getProtectionValues,
  getWarmth,
  getWeatherPenaltyMultiplier,
  getWeatherWeights,
  scoreRegions,
} from "@/lib/outfit/helpers/weather-helper";
import type { Outfit } from "@/types";
import type { ForecastDetails, WeatherProtectionResult } from "@/types/weather";

// An exact match to the warmth target scores 1. Too much or too little warmth lowers the score.
export function scoreWarmth(outfit: Outfit, feelsLike: number): number {
  const target = findTargetWarmth(feelsLike);
  const actual = getWarmth(outfit);

  return scoreRegions(actual, target, true, BODY_WARMTH_WEIGHTS, feelsLike);
}

// No protection needed or meeting the four-slot wind target earns full points.
export function scoreWind(
  outfit: Outfit,
  windSpeed: number,
  feelsLike: number,
): number {
  const target = findTargetWind(windSpeed);

  return scoreRegions(
    getProtectionValues(outfit, "windResistance"),
    target,
    false,
    PROTECTION_WEIGHTS,
    feelsLike,
  );
}

// Rain and snow use whichever amount is higher to set the four-slot target.
export function scoreRain(
  outfit: Outfit,
  rainVolume: number,
  feelsLike: number,
): number {
  const target = findTargetRain(rainVolume);

  return scoreRegions(
    getProtectionValues(outfit, "waterResistance"),
    target,
    false,
    PROTECTION_WEIGHTS,
    feelsLike,
  );
}

/* --------------------------------- PUBLIC ---------------------------------- */

export function scoreWeatherProtection(
  outfit: Outfit,
  weather?: ForecastDetails,
): WeatherProtectionResult | null {
  if (!weather) return null;

  const rainVolume = Number.isFinite(weather.rainVolume)
    ? Math.max(0, weather.rainVolume)
    : 0;
  const snowVolume = Number.isFinite(weather.snowVolume)
    ? Math.max(0, weather.snowVolume)
    : 0;
  const precipitationVolume = Math.max(rainVolume, snowVolume);
  const warmthScore = scoreWarmth(outfit, weather.feelsLike);
  const rainScore = scoreRain(outfit, precipitationVolume, weather.feelsLike);
  const windScore = scoreWind(outfit, weather.windSpeed, weather.feelsLike);

  const weights = getWeatherWeights(
    rainVolume,
    weather.windSpeed,
    weather.feelsLike,
    snowVolume,
  );

  const baseScore =
    warmthScore * weights.warmth +
    rainScore * weights.rain +
    windScore * weights.wind;

  const penalty = getWeatherPenaltyMultiplier(
    outfit,
    rainVolume,
    weather.feelsLike,
  );
  return {
    score: baseScore * penalty,
    warmth: warmthScore,
    rain: rainScore,
    wind: windScore,
    weights,
    penalty,
    feelsLike: weather.feelsLike,
    windSpeed: weather.windSpeed,
    precipitation: {
      kind: snowVolume > rainVolume ? "snow" : "rain",
      volume: precipitationVolume,
    },
  };
}
