CREATE TYPE "public"."category" AS ENUM('top', 'bottom', 'onePiece', 'outerwear', 'footwear', 'accessory');--> statement-breakpoint
CREATE TYPE "public"."closet_item_fit" AS ENUM('skinny', 'slim', 'regular', 'relaxed', 'oversized', 'boxy');--> statement-breakpoint
CREATE TYPE "public"."closet_item_formality" AS ENUM('casual', 'smart-casual', 'business-casual', 'formal');--> statement-breakpoint
CREATE TYPE "public"."closet_item_length" AS ENUM('cropped', 'waist', 'hip', 'knee', 'midi', 'ankle', 'full');--> statement-breakpoint
CREATE TYPE "public"."closet_item_material" AS ENUM('cotton', 'denim', 'linen', 'fleece', 'knit', 'wool', 'corduroy', 'canvas', 'silk-satin', 'nylon', 'leather', 'suede', 'other');--> statement-breakpoint
CREATE TYPE "public"."closet_item_silhouette" AS ENUM('straight', 'tapered', 'wide-leg', 'bootcut', 'a-line');--> statement-breakpoint
CREATE TYPE "public"."closet_item_style" AS ENUM('streetwear', 'minimalist', 'vintage', 'alternative', 'preppy', 'athletic');--> statement-breakpoint
CREATE TABLE "ClosetItem" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"img_uri" text NOT NULL,
	"category" "category" NOT NULL,
	"sub_category" text NOT NULL,
	"color_hex" text NOT NULL,
	"material" "closet_item_material"[2] DEFAULT '{}',
	"size" text,
	"fit" "closet_item_fit",
	"silhouette" "closet_item_silhouette",
	"length" "closet_item_length",
	"water_resistance" integer DEFAULT 0 NOT NULL,
	"wind_resistance" integer DEFAULT 0 NOT NULL,
	"formalities" "closet_item_formality"[] DEFAULT '{}' NOT NULL,
	"styles" "closet_item_style"[] DEFAULT '{}' NOT NULL,
	"warmth" integer NOT NULL,
	"worn_count" integer DEFAULT 0 NOT NULL,
	"last_worn_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"deleted_at" timestamp,
	CONSTRAINT "ClosetItem_id_user_id_unique" UNIQUE("id","user_id")
);
--> statement-breakpoint
CREATE TABLE "SavedOutfit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"occasion" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "SavedOutfit_user_id_name_unique" UNIQUE("user_id","name"),
	CONSTRAINT "SavedOutfit_id_user_id_unique" UNIQUE("id","user_id")
);
--> statement-breakpoint
CREATE TABLE "SavedOutfitItem" (
	"saved_outfit_id" uuid NOT NULL,
	"closet_item_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	CONSTRAINT "SavedOutfitItem_saved_outfit_id_closet_item_id_pk" PRIMARY KEY("saved_outfit_id","closet_item_id")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"user_id" text PRIMARY KEY NOT NULL,
	"email" text,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "ClosetItem" ADD CONSTRAINT "ClosetItem_user_id_users_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "SavedOutfit" ADD CONSTRAINT "SavedOutfit_user_id_users_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "SavedOutfitItem" ADD CONSTRAINT "SavedOutfitItem_user_id_users_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "SavedOutfitItem" ADD CONSTRAINT "SavedOutfitItem_outfit_owner_fk" FOREIGN KEY ("saved_outfit_id","user_id") REFERENCES "public"."SavedOutfit"("id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "SavedOutfitItem" ADD CONSTRAINT "SavedOutfitItem_closet_owner_fk" FOREIGN KEY ("closet_item_id","user_id") REFERENCES "public"."ClosetItem"("id","user_id") ON DELETE cascade ON UPDATE no action;