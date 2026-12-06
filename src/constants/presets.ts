import type {
  CreateClosetItemInput,
  Fit,
  GarmentTypes,
  Length,
  OccasionProfile,
  Silhouette,
  SubCategory,
} from "@/types";

type SubcategoryDefaults = Partial<
  Pick<
    CreateClosetItemInput,
    | "fit"
    | "formalities"
    | "length"
    | "materials"
    | "silhouette"
    | "warmth"
  >
>;

export const SUBCATEGORY_DEFAULTS: Partial<
  Record<SubCategory, SubcategoryDefaults>
> = {
  // Tops
  "t-shirt": {
    warmth: 1,
    formalities: ["casual"],
    materials: ["cotton"],
    fit: "regular",
    length: "hip",
  },
  polo: {
    warmth: 1,
    formalities: ["casual", "smart-casual"],
    materials: ["cotton"],
    fit: "regular",
    length: "hip",
  },
  "long-sleeve": {
    warmth: 2,
    formalities: ["casual", "smart-casual"],
    materials: ["cotton"],
    fit: "regular",
    length: "hip",
  },
  blouse: {
    warmth: 1,
    formalities: ["smart-casual", "business-casual"],
    materials: ["cotton"],
    fit: "regular",
    length: "hip",
  },
  "button-down": {
    warmth: 2,
    formalities: ["smart-casual", "business-casual", "formal"],
    materials: ["cotton"],
    fit: "regular",
    length: "hip",
  },
  hoodie: {
    warmth: 3,
    formalities: ["casual"],
    materials: ["fleece"],
    fit: "relaxed",
    length: "hip",
  },
  sweater: {
    warmth: 3,
    formalities: ["casual", "smart-casual"],
    materials: ["knit"],
    fit: "regular",
    length: "hip",
  },
  cardigan: {
    warmth: 2,
    formalities: ["smart-casual", "business-casual"],
    materials: ["knit"],
    fit: "regular",
    length: "hip",
  },

  // Bottoms
  shorts: {
    warmth: 0,
    formalities: ["casual"],
    materials: ["cotton"],
    fit: "regular",
    length: "knee",
  },
  skirt: {
    warmth: 1,
    formalities: ["casual", "smart-casual"],
    fit: "regular",
    silhouette: "a-line",
    length: "knee",
  },
  jeans: {
    warmth: 2,
    formalities: ["casual", "smart-casual"],
    materials: ["denim"],
    fit: "regular",
    silhouette: "straight",
    length: "full",
  },
  pants: {
    warmth: 2,
    formalities: ["smart-casual", "business-casual"],
    materials: ["cotton"],
    fit: "regular",
    silhouette: "straight",
    length: "full",
  },
  leggings: {
    warmth: 2,
    formalities: ["casual"],
    materials: ["knit"],
    fit: "skinny",
    length: "ankle",
  },
  sweatpants: {
    warmth: 2,
    formalities: ["casual"],
    materials: ["fleece"],
    fit: "relaxed",
    silhouette: "tapered",
    length: "ankle",
  },

  // One-Pieces
  dress: {
    warmth: 2,
    formalities: ["smart-casual", "formal"],
    fit: "regular",
    silhouette: "a-line",
    length: "midi",
  },
  jumpsuit: {
    warmth: 2,
    formalities: ["casual", "smart-casual"],
    fit: "regular",
    silhouette: "straight",
    length: "full",
  },

  // Outerwear
  jacket: {
    warmth: 2,
    formalities: ["casual", "smart-casual"],
    fit: "regular",
    silhouette: "straight",
    length: "hip",
  },
  coat: {
    warmth: 4,
    formalities: ["smart-casual", "business-casual"],
    fit: "regular",
    silhouette: "straight",
    length: "knee",
  },
  blazer: {
    warmth: 2,
    formalities: ["business-casual", "formal"],
    fit: "regular",
    silhouette: "straight",
    length: "hip",
  },

  // Shoes
  sneakers: { warmth: 1, formalities: ["casual"] },
  "dress-shoes": { warmth: 1, formalities: ["business-casual", "formal"] },
  heels: {
    warmth: 1,
    formalities: ["smart-casual", "business-casual", "formal"],
  },
  sandals: { warmth: 0, formalities: ["casual"] },
  boots: { warmth: 3, formalities: ["casual", "smart-casual"] },
  loafers: {
    warmth: 1,
    formalities: ["smart-casual", "business-casual"],
  },
};

export const OCCASION_PRESETS: OccasionProfile[] = [
  {
    id: "everyday",
    name: "Everyday",
    bannedSubCategories: [],
    preferredFormalities: ["casual", "smart-casual"],
    preferredStyles: [
      "streetwear",
      "minimalist",
      "vintage",
      "alternative",
      "athletic",
    ],
  },
  {
    id: "school",
    name: "School",
    bannedSubCategories: [],
    preferredFormalities: ["casual", "smart-casual"],
    preferredStyles: [
      "streetwear",
      "minimalist",
      "vintage",
      "preppy",
      "athletic",
    ],
  },
  {
    id: "work",
    name: "Work",
    strict: true,
    bannedSubCategories: [
      "shorts",
      "leggings",
      "sweatpants",
      "hoodie",
      "sandals",
    ],
    preferredFormalities: ["smart-casual", "business-casual"],
    preferredStyles: ["minimalist", "preppy", "vintage"],
  },
  {
    id: "date",
    name: "Date",
    strict: true,
    bannedSubCategories: ["sweatpants", "sandals"],
    preferredFormalities: ["smart-casual"],
    preferredStyles: ["minimalist", "vintage", "alternative", "preppy"],
  },
  {
    id: "interview",
    name: "Interview",
    strict: true,
    bannedSubCategories: [
      "shorts",
      "leggings",
      "sweatpants",
      "hoodie",
      "sandals",
      "sneakers",
    ],
    preferredFormalities: ["business-casual", "formal"],
    preferredStyles: ["minimalist", "preppy"],
  },
  {
    id: "party",
    name: "Party",
    bannedSubCategories: ["sweatpants"],
    preferredFormalities: ["smart-casual", "casual"],
    preferredStyles: ["streetwear", "vintage", "alternative", "preppy"],
  },
  {
    id: "gym",
    name: "Gym",
    strict: true,
    bannedSubCategories: ["sandals"],
    preferredFormalities: ["casual"],
    preferredStyles: ["athletic"],
  },
];

export const CATEGORY_ATTRIBUTES: Record<
  GarmentTypes,
  {
    fits: readonly Fit[];
    silhouettes: readonly Silhouette[];
    lengths: readonly Length[];
  }
> = {
  top: {
    fits: ["skinny", "slim", "regular", "relaxed", "oversized", "boxy"],
    silhouettes: [], // Hide silhouette picker for tops
    lengths: ["cropped", "waist", "hip", "knee"],
  },
  bottom: {
    fits: ["skinny", "slim", "regular", "relaxed", "oversized"],
    silhouettes: ["straight", "tapered", "wide-leg", "bootcut", "a-line"],
    lengths: ["cropped", "hip", "knee", "midi", "ankle", "full"],
  },
  onePiece: {
    fits: ["skinny", "slim", "regular", "relaxed", "oversized"],
    silhouettes: ["straight", "tapered", "wide-leg", "a-line"],
    lengths: ["hip", "knee", "midi", "ankle", "full"],
  },
  outerwear: {
    fits: ["slim", "regular", "relaxed", "oversized", "boxy"],
    silhouettes: ["straight", "a-line"],
    lengths: ["cropped", "waist", "hip", "knee", "midi", "ankle", "full"],
  },
};
