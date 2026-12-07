import { describe, expect, it } from "vitest";

import {
  parseClosetItemUpdate,
  parseCreateClosetItemInput,
} from "@/server/services/closet-item-validation";

const validItem = {
  name: "Everyday shirt",
  imgUri: "file:///shirt.jpg",
  category: "top",
  subCategory: "t-shirt",
  colorHex: "#223344",
  materials: ["cotton"],
  warmth: 1,
};

describe("closet item request validation", () => {
  it("accepts a valid item and does not accept a client-supplied owner", () => {
    expect(
      parseCreateClosetItemInput({ ...validItem, userId: "another-user" }),
    ).toEqual(validItem);
  });

  it("rejects category mismatches and invalid enum values", () => {
    expect(
      parseCreateClosetItemInput({
        ...validItem,
        category: "bottom",
      }),
    ).toBeNull();
    expect(
      parseCreateClosetItemInput({
        ...validItem,
        waterResistance: 99,
      }),
    ).toBeNull();
  });

  it("rejects ownership edits and invalid worn counts", () => {
    expect(parseClosetItemUpdate({ userId: "another-user" })).toBeNull();
    expect(parseClosetItemUpdate({ wornCount: -1 })).toBeNull();
    expect(parseClosetItemUpdate({ wornCount: 3 })).toEqual({ wornCount: 3 });
  });
});
