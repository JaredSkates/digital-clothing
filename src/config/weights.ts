import type {
  Length,
  Material,
  MaterialPair,
  OutfitScoreBreakdown,
  RegionValues,
  Silhouette,
} from "@/types";

export const OUTFIT_SCORE_WEIGHTS = {
  weatherProtection: 0.25,
  formality: 0.22,
  colorHarmony: 0.18,
  silhouette: 0.16,
  materialCompatibility: 0.02,
  styleRelevance: 0.09,
} as const satisfies Partial<Record<keyof OutfitScoreBreakdown, number>>;

export const BODY_WARMTH_WEIGHTS: RegionValues = {
  upperBody: 0.6,
  lowerBody: 0.3,
  feet: 0.1,
};

// Rain and wind hit the upper body hardest.
export const PROTECTION_WEIGHTS: RegionValues = {
  upperBody: 0.55,
  lowerBody: 0.25,
  feet: 0.2,
};

export const MATERIAL_COMPATIBILITY_CONFIG = {
  neutralScore: 0.5,
  sameMaterialScore: 0.7,
  pairScores: {
    "canvas|denim": 0.78,
    "corduroy|denim": 0.8,
    "cotton|denim": 0.8,
    "cotton|knit": 0.75,
    "cotton|linen": 0.82,
    "cotton|wool": 0.75,
    "denim|knit": 0.8,
    "denim|leather": 0.82,
    "denim|suede": 0.8,
    "denim|wool": 0.78,
    "leather|wool": 0.8,
    "silk-satin|wool": 0.78,
    "corduroy|knit": 0.78,
  } as Partial<Record<MaterialPair, number>>,
} as const;

export const COLOR_HARMONY_CONFIG = {
  // How visually large each category is. Shoes matter, but far less than a top.
  visualWeight: {
    top: 1,
    bottom: 1,
    onePiece: 1,
    outerwear: 0.8,
    footwear: 0.3,
  } as Record<string, number>,
  fallbackWeight: 0.5,

  analogousMaxGap: 40,
  complementaryMinGap: 145,
  triadicTolerance: 15,

  // --- clustering ---
  /** Hues within this many degrees count as "the same color". Keep well below analogousMaxGap. */
  clusterTolerance: 25,

  // --- base score per scheme (before adjustments) ---
  baseScore: 0.85,

  // --- score adjustments: positive = bonus (capped by maxBonus), negative = penalty ---
  adjust: {
    maxBonus: 0.1,
    colorPop: 0.05,
    goodContrast: 0.05,
    neutralBalance: 0.05,
    boldMood: 0.05,
    tooManyVivid: -0.1,
    calmButBright: -0.05,
  },

  // --- what triggers an adjustment ---
  threshold: {
    contrastSpread: 0.35, // lightness spread for the contrast bonus
    tooManyVivid: 2, // vivid pieces before the penalty
    calmMoodVivid: 1, // vivid pieces that clash with a calm mood
  },
} as const;

export const SILHOUETTE_CONFIG = {
  // Base volume from FITS index:
  // 0: skinny, 1: slim, 2: regular, 3: relaxed, 4: oversized, 5: boxy
  silhouetteVolume: {
    tapered: -0.5,
    straight: 0,
    bootcut: 0.5,
    "a-line": 1.0,
    "wide-leg": 1.5,
  } satisfies Record<Silhouette, number>,

  // longer hems carry more visual weight
  lengthVolume: {
    cropped: -0.75,
    waist: -0.25,
    hip: 0, // Baseline
    knee: 0.25,
    midi: 0.5,
    ankle: 0.75,
    full: 1.0,
  } satisfies Record<Length, number>,

  // Fabric drape & visual density modifier
  materialVolume: {
    "silk-satin": -0.5, // Fluid drape hugs closer to the body
    linen: -0.25,
    cotton: 0, // Baseline
    nylon: 0,
    other: 0,
    knit: 0.25,
    denim: 0.5,
    corduroy: 0.5,
    fleece: 0.75,
    canvas: 0.75,
    suede: 0.75,
    wool: 1.0,
    leather: 1.0,
  } satisfies Record<Material, number>,

  layering: {
    extraPieceWeight: 0.4,
    // How much a long coat (knee/midi/ankle/full) also adds visual weight to the lower half
    longOuterwearLowerWeight: 0.35,
  },

  thresholds: {
    shapeDiff: 1.5,
  },
} as const;
