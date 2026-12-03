import {
  ClosetItem,
  ClothingItemUpdate,
  NewClosetItem,
} from "@/types/clothing";
import { applyUpdate, normalizeDetails } from "@/utils/closet-item";

/**
 * Web fallback for closet-storage.ts.
 *
 * expo-file-system doesn't run on web, so on web the closet only lives in
 * memory and is cleared when the page reloads. Metro picks this file
 * automatically on web, the same way it picks app-tabs.web.tsx.
 */

let items: ClosetItem[] = [];

function indexOfItem(id: string): number {
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) throw new Error("This item no longer exists.");
  return index;
}

export async function getClosetItems(): Promise<ClosetItem[]> {
  return [...items].sort((a, b) => b.createdAt - a.createdAt);
}

export async function getClosetItem(id: string): Promise<ClosetItem | null> {
  return items.find((item) => item.id === id) ?? null;
}

export async function addClosetItem({
  imgUri,
  ...input
}: NewClosetItem): Promise<ClosetItem> {
  const item: ClosetItem = {
    ...normalizeDetails(input),
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: Date.now(),
    imgUri,
  };
  items = [...items, item];
  return item;
}

export async function updateClosetItem(
  id: string,
  changes: ClothingItemUpdate,
): Promise<ClosetItem> {
  const current = items[indexOfItem(id)];
  const next: ClosetItem = { ...current, ...applyUpdate(current, changes) };
  items = items.map((item) => (item.id === id ? next : item));
  return next;
}

export async function replaceClosetItemImage(
  id: string,
  sourceUri: string,
): Promise<ClosetItem> {
  const current = items[indexOfItem(id)];
  const next: ClosetItem = { ...current, imgUri: sourceUri };
  items = items.map((item) => (item.id === id ? next : item));
  return next;
}

export async function deleteClosetItem(id: string): Promise<void> {
  items = items.filter((item) => item.id !== id);
}
