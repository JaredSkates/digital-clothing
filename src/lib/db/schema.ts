// db/schema.ts
import type {
  OccasionProfile,
  SubCategory,
  WarmthLevel,
  WeatherResistance,
} from "@/types";
import {
  integer,
  foreignKey,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import {
  CATEGORIES,
  FITS,
  FORMALITIES,
  LENGTHS,
  MATERIALS,
  SILHOUETTES,
  STYLES,
} from "../../constants/closet";

// ==========================================
// 1. Enums
// ==========================================

export const categoryEnum = pgEnum("category", CATEGORIES);
export const closetItemFitEnum = pgEnum("closet_item_fit", FITS);
export const closetItemMaterialEnum = pgEnum(
  "closet_item_material",
  MATERIALS,
);
export const closetItemFormalityEnum = pgEnum(
  "closet_item_formality",
  FORMALITIES,
);
export const closetItemStyleEnum = pgEnum("closet_item_style", STYLES);
export const closetItemSilhouetteEnum = pgEnum(
  "closet_item_silhouette",
  SILHOUETTES,
);
export const closetItemLengthEnum = pgEnum("closet_item_length", LENGTHS);

// ==========================================
// 2. Core Tables
// ==========================================

export const users = pgTable("users", {
  userId: text("user_id").primaryKey(), // Clerk user ID
  email: text("email"), // may be null (e.g. some SSO cases)
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const ClosetItem = pgTable("ClosetItem", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => users.userId, { onDelete: "cascade" }),

  name: text("name").notNull(),
  imgUri: text("img_uri").notNull(),

  category: categoryEnum("category").notNull(),
  subCategory: text("sub_category").$type<SubCategory>().notNull(),

  colorHex: text("color_hex").notNull(),
  materials: closetItemMaterialEnum("material").array(2).default([]),
  size: text("size"),
  fit: closetItemFitEnum("fit"),
  silhouette: closetItemSilhouetteEnum("silhouette"),
  length: closetItemLengthEnum("length"),

  waterResistance: integer("water_resistance")
    .$type<WeatherResistance>()
    .notNull()
    .default(0),
  windResistance: integer("wind_resistance")
    .$type<WeatherResistance>()
    .notNull()
    .default(0),

  formalities: closetItemFormalityEnum("formalities")
    .array()
    .notNull()
    .default([]),
  styles: closetItemStyleEnum("styles").array().notNull().default([]),
  warmth: integer("warmth").$type<WarmthLevel>().notNull(),

  wornCount: integer("worn_count").default(0).notNull(),
  lastWornAt: timestamp("last_worn_at"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  deletedAt: timestamp("deleted_at"),
}, (table) => [
  unique("ClosetItem_id_user_id_unique").on(table.id, table.userId),
]);

export const SavedOutfit = pgTable("SavedOutfit", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id")
    .notNull()
    .references(() => users.userId, { onDelete: "cascade" }),
  name: text("name").notNull(),
  occasion: text("occasion").$type<OccasionProfile>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  unique("SavedOutfit_user_id_name_unique").on(table.userId, table.name),
  unique("SavedOutfit_id_user_id_unique").on(table.id, table.userId),
]);

// ==========================================
// 3. Relation Tables
// ==========================================

export const SavedOutfitItem = pgTable(
  "SavedOutfitItem",
  {
    SavedOutfitId: uuid("saved_outfit_id").notNull(),
    ClosetItemId: uuid("closet_item_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => users.userId, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.SavedOutfitId, table.ClosetItemId] }),
    foreignKey({
      name: "SavedOutfitItem_outfit_owner_fk",
      columns: [table.SavedOutfitId, table.userId],
      foreignColumns: [SavedOutfit.id, SavedOutfit.userId],
    }).onDelete("cascade"),
    foreignKey({
      name: "SavedOutfitItem_closet_owner_fk",
      columns: [table.ClosetItemId, table.userId],
      foreignColumns: [ClosetItem.id, ClosetItem.userId],
    }).onDelete("cascade"),
  ],
);
