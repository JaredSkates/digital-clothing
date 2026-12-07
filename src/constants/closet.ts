import { GarmentTypes } from "@/types";

// Accessories remain a closet category, but are not part of generated outfits yet.
export const CATEGORIES = [
  "top",
  "bottom",
  "onePiece",
  "outerwear",
  "footwear",
  "accessory",
] as const;

export const GARMENT_CATEGORIES: readonly GarmentTypes[] = [
  "top",
  "bottom",
  "onePiece",
  "outerwear",
];

export const SUB_CATEGORIES = {
  top: [
    "t-shirt",
    "polo",
    "long-sleeve",
    "blouse",
    "button-down",
    "hoodie",
    "sweater",
    "cardigan",
    "other",
  ],
  bottom: [
    "shorts",
    "pants",
    "jeans",
    "skirt",
    "leggings",
    "sweatpants",
    "other",
  ],
  onePiece: ["dress", "jumpsuit", "other"],
  outerwear: ["jacket", "coat", "blazer", "other"],
  footwear: [
    "sneakers",
    "boots",
    "dress-shoes",
    "heels",
    "sandals",
    "loafers",
    "other",
  ],
  accessory: ["hat", "scarf", "bags", "belts", "jewelry", "other"],
} as const;

export const WARMTH_LEVELS = [
  { value: 0, label: "none" },
  { value: 1, label: "light" },
  { value: 2, label: "moderate" },
  { value: 3, label: "warm" },
  { value: 4, label: "very-warm" },
  { value: 5, label: "toasty" },
] as const;

export const WEATHER_RESISTANCE_LEVELS = [
  { value: 0, label: "none" },
  { value: 1, label: "low" },
  { value: 2, label: "medium" },
  { value: 3, label: "high" },
] as const;

export const STYLES = [
  "streetwear",
  "minimalist",
  "vintage",
  "alternative",
  "preppy",
  "athletic",
] as const;

export const FORMALITIES = [
  "casual",
  "smart-casual",
  "business-casual",
  "formal",
] as const;

export const FITS = [
  "skinny", // Tight / second-skin (leggings, skinny jeans)
  "slim", // Tailored close to the body
  "regular", // Classic / standard fit
  "relaxed", // Easy, roomy, slouchy
  "oversized", // Exaggerated, drop-shoulder, extra volume
  "boxy", // Wide, square torso shape (tops & jackets)
] as const;

export const SILHOUETTES = [
  "straight", // Straight-leg pants, shift dresses, column skirts
  "tapered", // Narrows at the ankle (joggers, carrot pants, barrel)
  "wide-leg", // Loose from hip/thigh to hem (palazzo, wide trousers)
  "bootcut", // Slight flare below the knee (bootcut & flare jeans)
  "a-line", // Fitted at waist, flares out (skater dresses, A-line skirts/coats)
] as const;

export const LENGTHS = [
  "cropped", // Midriff tops, cropped jackets, micro-minis
  "waist", // Waist-length jackets & tops
  "hip", // Standard tops, blazers, mini skirts/shorts
  "knee", // Knee-length dresses, skirts, Bermuda shorts, car coats
  "midi", // Mid-calf dresses, skirts, capris, 3/4 coats
  "ankle", // Ankle pants, 7/8 leggings, tea-length dresses
  "full", // Full-length trousers, maxi dresses, long coats
] as const;

export const MATERIALS = [
  "cotton", // Tees, poplin shirts, standard chinos
  "denim", // Jeans, denim jackets & skirts
  "linen", // Summer shirts, breezy trousers & dresses
  "fleece", // Hoodies, sweatshirts, sweatpants, sherpa
  "knit", // Sweaters, cardigans, ribbed tops
  "wool", // Tailored coats, suit trousers, heavy flannels
  "corduroy", // Corduroy pants, overshirts & jackets
  "canvas", // Workwear jackets, heavy totes, duck pants
  "silk-satin", // Slip dresses, blouses, formalwear
  "nylon", // Puffers, windbreakers, track pants, activewear
  "leather", // Smooth & pebbled leather (real or faux)
  "suede", // Brushed suede & nubuck (real or faux)
  "other", // Velvet, mesh, lace, sequins, etc.
] as const;

// --------------- Weather ---------------
export const COLD_POINT = 65;

// Steps off target at which the score reaches 0.
export const STRICT_TOLERANCE = 0.75;
export const REG_TOLERANCE = 1.5;

export const FREEZING = 40;
export const SCORCHING = 85;

// ---------------------------------------

export const MAX_OUTFIT_SLOTS = 4;
export const TOP_K = 5;

// ---------- Color OKLCH ----------
export const MUTED_CHROMA_MAX = 0.04;
export const VIVID_CHROMA_MINIMUM = 0.12;
