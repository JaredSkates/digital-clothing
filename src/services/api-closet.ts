import { CATEGORIES } from "@/constants/closet";
import { authenticatedFetch, type GetToken } from "@/lib/api";
import type {
  ClosetItemType,
  ClosetItemUpdate,
  CreateClosetItemInput,
} from "@/types";

export type { ClosetItemUpdate } from "@/types";

const CLOSET_ITEMS_URL = "/api/closet-items";

async function getResponseError(response: Response): Promise<Error> {
  const message = await response.text();
  try {
    const data: unknown = JSON.parse(message);
    if (
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof data.error === "string"
    ) {
      return new Error(data.error);
    }
  } catch {
    // Keep the response text below when the server did not return JSON.
  }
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
    typeof value.userId !== "string" ||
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

export async function fetchClosetItems(
  getToken: GetToken,
): Promise<ClosetItemType[]> {
  const response = await authenticatedFetch(CLOSET_ITEMS_URL, getToken);
  if (!response.ok) throw await getResponseError(response);

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Closet API must return an array of clothing items.");
  }

  return data.map(parseClosetItem);
}

export async function createClosetItem(
  getToken: GetToken,
  item: CreateClosetItemInput,
): Promise<void> {
  const response = await authenticatedFetch(CLOSET_ITEMS_URL, getToken, {
    method: "POST",
    body: JSON.stringify(item),
  });

  if (!response.ok) throw await getResponseError(response);
}

export async function deleteClosetItem(
  id: string,
  getToken: GetToken,
): Promise<void> {
  const response = await authenticatedFetch(
    `${CLOSET_ITEMS_URL}/${encodeURIComponent(id)}`,
    getToken,
    { method: "DELETE" },
  );

  if (!response.ok) throw await getResponseError(response);
}

export async function updateClosetItem(
  id: string,
  getToken: GetToken,
  changes: ClosetItemUpdate,
): Promise<ClosetItemType> {
  const response = await authenticatedFetch(
    `${CLOSET_ITEMS_URL}/${encodeURIComponent(id)}`,
    getToken,
    {
      method: "PATCH",
      body: JSON.stringify(changes),
    },
  );

  if (!response.ok) throw await getResponseError(response);
  if (response.status === 204) {
    const updated = await getClosetItem(id, getToken);
    if (!updated) throw new Error("The updated closet item could not be loaded.");
    return updated;
  }
  return parseClosetItem(await response.json());
}

export async function getClosetItem(
  id: string,
  getToken: GetToken,
): Promise<ClosetItemType | null> {
  const response = await authenticatedFetch(
    `${CLOSET_ITEMS_URL}/${encodeURIComponent(id)}`,
    getToken,
  );
  if (response.status === 404) return null;
  if (!response.ok) throw await getResponseError(response);
  return parseClosetItem(await response.json());
}
