import {
  Category,
  Fit,
  Formality,
  Material,
  Resistance,
  StyleTag,
  Warmth,
} from "@/constants/clothing";

// Everything we know about an item. Optional tags are null until the user sets them.
export type ClothingDetails = {
  name: string;
  category: Category;
  subcategory: string | null; // depends on category, e.g. "t-shirt" for top
  color: string | null; // hex code, e.g. "#2B2B2B"
  material: Material | null;
  fit: Fit | null;
  formality: Formality | null;
  style: StyleTag | null;
  warmth: Warmth | null;
  resistance: Resistance | null;
  size: string | null; // free text
  wornCount: number; // defaults to 0
};

// Form data for creating an item. Name and category are required up front.
export type ClothingInput = Pick<ClothingDetails, "name" | "category">;
export type ClothingFormProps = {
  onSubmit: (data: ClothingInput) => void;
};

// Form data + the picked image, i.e. everything needed to add an item to the closet
export type NewClosetItem = ClothingInput & { imgUri: string };

// Partial changes for an item that has already been saved
export type ClothingItemUpdate = Partial<ClothingDetails>;

// An item that has been saved to the closet
export type ClosetItem = ClothingDetails & {
  id: string;
  createdAt: number;
  imgUri: string;
};
