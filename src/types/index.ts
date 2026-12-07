import type {
  CATEGORIES,
  FITS,
  FORMALITIES,
  LENGTHS,
  MATERIALS,
  SILHOUETTES,
  STYLES,
  SUB_CATEGORIES,
  WARMTH_LEVELS,
  WEATHER_RESISTANCE_LEVELS,
} from "@/constants/closet";
import type { ClosetItem, SavedOutfit } from "@/lib/db/schema";
import { WeatherProtectionResult } from "./weather";

// ---------- Frontend ---------
export type ClosetItemFormInput = {
  name: string;
  category: Category | "";
  imgUri: string | null;
};

// ----------- closet item data ------------------

export type Category = (typeof CATEGORIES)[number];
export type GarmentTypes = Exclude<Category, "accessory" | "footwear">;
export type SubCategory = (typeof SUB_CATEGORIES)[Category][number];
export type Formality = (typeof FORMALITIES)[number];
export type Style = (typeof STYLES)[number];
export type Fit = (typeof FITS)[number];
export type Silhouette = (typeof SILHOUETTES)[number];
export type Length = (typeof LENGTHS)[number];
export type Material = (typeof MATERIALS)[number];
export type MaterialPair = `${Material}|${Material}`;
export type WarmthLevel = (typeof WARMTH_LEVELS)[number]["value"]; // 0 | 1 | 2 | 3 | 4 | 5
export type WeatherResistance =
  (typeof WEATHER_RESISTANCE_LEVELS)[number]["value"]; // 0 | 1 | 2 | 3

export type ClosetItemType = typeof ClosetItem.$inferSelect;
export type CreateClosetItemInput = Omit<
  typeof ClosetItem.$inferInsert,
  | "id"
  | "userId"
  | "createdAt"
  | "updatedAt"
  | "deletedAt"
  | "lastWornAt"
  | "wornCount"
>;
export type ClosetItemUpdate = Partial<CreateClosetItemInput> &
  Pick<Partial<ClosetItemType>, "wornCount">;
export type CategorizedCloset = Record<Category, ClosetItemType[]>;
export type GarmentItem = ClosetItemType & {
  category: GarmentTypes;
  fit?: Fit;
  silhouette?: Silhouette;
};
// ---------------- outfit -----------------

export type Outfit = Partial<Record<Category, ClosetItemType>>;

export type OutfitScoreBreakdown = {
  styleRelevance: number | null;
  formality: number | null;
  weatherProtection: WeatherProtectionResult | null;
  colorHarmony: ColorScoreResult;
  silhouette: SilhouetteResult;
  materialCompatibility: MaterialResult | null;
};

export type ScoredOutfit = {
  outfit: Outfit;
  score: number; // 0 to 1
  breakdown: OutfitScoreBreakdown;
};

export type BodyRegion = "upperBody" | "lowerBody" | "feet";

export type RegionValues = Record<BodyRegion, number>;

// ------------------ occasion ----------------------

export type OccasionType =
  | "everyday"
  | "school"
  | "work"
  | "date"
  | "interview"
  | "party"
  | "gym";

export type OccasionProfile = {
  id: string;
  name: string;
  strict?: boolean; // when true, preferredFormalities & preferredStyles act as hard filters
  bannedSubCategories: SubCategory[];
  bannedItemIds?: string[];
  preferredFormalities: Formality[];
  preferredStyles: Style[];
};
// --------------- color scoring -----------

export type OklchColor = {
  lightness: number;
  chroma: number;
  hue: number;
};
export type ColorFamily =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "purple"
  | "black"
  | "gray"
  | "white"
  | "brown"
  | "beige";

export type ColorTrait =
  | "achromatic"
  | "neutral"
  | "vivid"
  | "muted"
  | "light"
  | "midtone"
  | "dark"
  | "earth"
  | "warm"
  | "cool";
export interface ColorClassification {
  /** e.g. "muted-earth-neutral", "dark-neutral", "vivid" */
  label: string;
  colorFamily: ColorFamily;
  /** All matching descriptors so nothing is lost */
  traits: ColorTrait[];
}
export type ColorReadyItem = {
  item: ClosetItemType;
  oklch: OklchColor;
  colorRole: ColorTrait[];
  colorFamily: ColorFamily;
  visualWeight: number;
};

export type ColorMood = "calm" | "balanced" | "bold";

export type ColorScheme =
  | "neutral"
  | "monochromatic"
  | "accented-neutral"
  | "analogous"
  | "complementary"
  | "triadic"
  | "split-complementary"
  | "busy";

export type ColorHarmonyOptions = {
  colorMood?: ColorMood;
};

export type Adjustment = { label: string; delta: number };

export type ColorScoreResult = {
  score: number | null;
  scheme: ColorScheme | null;
  notes: string[];
  breakdown: {
    base: number;
    adjustments: Adjustment[];
    clusters: number[];
    achromatic: string[];
    chromatic: string[];
  };
};

// ---------------------------------------
export type SavedOutfitType = typeof SavedOutfit.$inferSelect;
export type NewSavedOutfitType = typeof SavedOutfit.$inferInsert;

// --------------- Silhouette scoring -----------

export type SilhouetteShape = "top-heavy" | "bottom-heavy" | "balanced";

export type SilhouetteResult = {
  score: number; // 0.00 to 1.00
  shape: SilhouetteShape;
  notes: string[];
};
// --------------- Material scoring -----------

export type MaterialPairScore = { a: Material; b: Material; score: number };

export type MaterialResult = {
  score: number;
  notes: string[];
};
