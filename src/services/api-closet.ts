import { CATEGORIES } from "@/constants/closet";
import type { ClosetItemType, NewClosetItemType } from "@/types";

const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL;

function getClosetItemsUrl(): string {
  if (!API_BASE_URL) {
    throw new Error("Closet API is not configured. Set EXPO_PUBLIC_API_BASE_URL.");
  }

  return `${API_BASE_URL.replace(/\/$/, "")}/api/closet-items`;
}

async function getResponseError(response: Response): Promise<Error> {
  const message = await response.text();
  return new Error(
    message || `Closet API request failed (${response.status}).`,
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseClosetItem(value: unknown): ClosetItemType {
  if (!isRecord(value)) {
    throw new Error("Closet API returned an invalid item.");
  }

  if (
    typeof value.id !== "string" ||
    typeof value.name !== "string" ||
    typeof value.imgUri !== "string" ||
    typeof value.category !== "string" ||
    !CATEGORIES.includes(value.category as (typeof CATEGORIES)[number]) ||
    typeof value.subCategory !== "string" ||
    typeof value.colorHex !== "string" ||
    !Array.isArray(value.formalities) ||
    !Array.isArray(value.styles) ||
    (value.materials !== null && !Array.isArray(value.materials)) ||
    typeof value.warmth !== "number" ||
    typeof value.windResistance !== "number" ||
    typeof value.waterResistance !== "number" ||
    typeof value.createdAt !== "string" ||
    typeof value.updatedAt !== "string"
  ) {
    throw new Error("Closet API returned an item with invalid fields.");
  }

  const createdAt = new Date(value.createdAt);
  const updatedAt = new Date(value.updatedAt);
  if (
    Number.isNaN(createdAt.getTime()) ||
    Number.isNaN(updatedAt.getTime())
  ) {
    throw new Error("Closet API returned invalid item timestamps.");
  }

  return {
    ...(value as Omit<
      ClosetItemType,
      "createdAt" | "updatedAt" | "lastWornAt" | "deletedAt"
    >),
    materials: Array.isArray(value.materials) ? value.materials : [],
    createdAt,
    updatedAt,
    lastWornAt:
      typeof value.lastWornAt === "string"
        ? new Date(value.lastWornAt)
        : null,
    deletedAt:
      typeof value.deletedAt === "string" ? new Date(value.deletedAt) : null,
  };
}

export async function fetchClosetItems(): Promise<ClosetItemType[]> {
  const response = await fetch(getClosetItemsUrl());
  if (!response.ok) throw await getResponseError(response);

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Closet API must return an array of clothing items.");
  }

  return data.map(parseClosetItem);
}

export async function createClosetItem(
  item: NewClosetItemType,
): Promise<void> {
  const response = await fetch(getClosetItemsUrl(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });

  if (!response.ok) throw await getResponseError(response);
}

export async function deleteClosetItem(id: string): Promise<void> {
  const response = await fetch(
    `${getClosetItemsUrl()}/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );

  if (!response.ok) throw await getResponseError(response);
}

export type ClosetItemUpdate = Partial<
  Omit<NewClosetItemType, "id" | "createdAt" | "updatedAt">
>;

export async function updateClosetItem(
  id: string,
  changes: ClosetItemUpdate,
): Promise<ClosetItemType> {
  const response = await fetch(
    `${getClosetItemsUrl()}/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes),
    },
  );

  if (!response.ok) throw await getResponseError(response);
  if (response.status === 204) {
    const updated = await getClosetItem(id);
    if (!updated) throw new Error("The updated closet item could not be loaded.");
    return updated;
  }
  return parseClosetItem(await response.json());
}

export async function getClosetItem(
  id: string,
): Promise<ClosetItemType | null> {
  const items = await fetchClosetItems();
  return items.find((item) => item.id === id) ?? null;
}
