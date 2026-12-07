import { describe, expect, it } from "vitest";

import type { ClosetItemType } from "@/types";
import {
  applyFilters,
  EMPTY_FILTERS,
  type ClosetFilters,
} from "@/utils/closet-filter";

const items: ClosetItemType[] = [
  {
    userId: "user_test",
    id: "shirt",
    name: "Everyday shirt",
    imgUri: "https://example.com/shirt.jpg",
    category: "top",
    subCategory: "t-shirt",
    colorHex: "#223344",
    materials: ["cotton"],
    size: "M",
    fit: "regular",
    silhouette: null,
    length: "hip",
    waterResistance: 0,
    windResistance: 2,
    formalities: ["casual", "smart-casual"],
    styles: ["streetwear"],
    warmth: 1,
    wornCount: 0,
    lastWornAt: null,
    createdAt: new Date("2026-01-01T00:00:00Z"),
    updatedAt: new Date("2026-01-01T00:00:00Z"),
    deletedAt: null,
  },
  {
    userId: "user_test",
    id: "pants",
    name: "Denim pants",
    imgUri: "https://example.com/pants.jpg",
    category: "bottom",
    subCategory: "pants",
    colorHex: "#AABBCC",
    materials: ["denim"],
    size: "L",
    fit: "relaxed",
    silhouette: "straight",
    length: "full",
    waterResistance: 1,
    windResistance: 0,
    formalities: ["business-casual"],
    styles: ["vintage"],
    warmth: 3,
    wornCount: 6,
    lastWornAt: null,
    createdAt: new Date("2026-01-02T00:00:00Z"),
    updatedAt: new Date("2026-01-02T00:00:00Z"),
    deletedAt: null,
  },
];

describe("closet filters", () => {
  it("returns all items when no filters are active", () => {
    expect(applyFilters(items, EMPTY_FILTERS)).toEqual(items);
  });

  it("matches any selected value within a filter and all selected filter groups", () => {
    const filters: ClosetFilters = {
      ...EMPTY_FILTERS,
      categories: ["top", "bottom"],
      subcategories: ["t-shirt"],
      materials: ["cotton", "denim"],
      formalities: ["casual"],
    };

    expect(applyFilters(items, filters).map((item) => item.id)).toEqual([
      "shirt",
    ]);
  });

  it("matches waterResistance and windResistance independently", () => {
    const byWind: ClosetFilters = {
      ...EMPTY_FILTERS,
      windResistance: 2,
    };
    expect(applyFilters(items, byWind).map((item) => item.id)).toEqual([
      "shirt",
    ]);

    const byWater: ClosetFilters = {
      ...EMPTY_FILTERS,
      waterResistance: 1,
    };
    expect(applyFilters(items, byWater).map((item) => item.id)).toEqual([
      "pants",
    ]);
  });

  it("keeps the existing size and times-worn filter behavior", () => {
    const filters: ClosetFilters = {
      ...EMPTY_FILTERS,
      sizes: ["L"],
      worn: "many",
    };

    expect(applyFilters(items, filters).map((item) => item.id)).toEqual([
      "pants",
    ]);
  });
});
