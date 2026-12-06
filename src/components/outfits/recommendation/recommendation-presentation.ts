export type Tone = "good" | "ok" | "low";

export const TONE_COLORS: Record<Tone, string> = {
  good: "#2E9E6B",
  ok: "#E0A12B",
  low: "#D9604C",
};

export const FORECAST_COLORS: Record<Tone, string> = {
  good: "#2E7D57",
  ok: "#8A6414",
  low: "#B4452F",
};

/** Appends an alpha channel to a 6-digit hex color, or returns `fallback`. */
export function tintFor(
  hex: string | undefined,
  fallback: string,
  opacity = "24",
): string {
  return hex && /^#[0-9a-f]{6}$/i.test(hex) ? `${hex}${opacity}` : fallback;
}

/** Accepts scores on a 0-1 or 0-100 scale and returns a 0-100 integer. */
export function toPercent(score: number): number {
  const value = score <= 1 ? score * 100 : score;
  return Math.round(Math.max(0, Math.min(100, value)));
}

export function toneFromPercent(percent: number): Tone {
  if (percent >= 75) return "good";
  if (percent >= 55) return "ok";
  return "low";
}

export function toneFromUnit(value: number): Tone {
  if (value >= 0.75) return "good";
  if (value >= 0.5) return "ok";
  return "low";
}
