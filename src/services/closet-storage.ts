import { Directory, File, Paths } from "expo-file-system";

import {
  ClosetItem,
  ClothingDetails,
  ClothingItemUpdate,
  NewClosetItem,
} from "@/types/clothing";
import { applyUpdate, normalizeDetails } from "@/utils/closet-item";

type StoredItem = ClothingDetails & {
  id: string;
  createdAt: number;
  fileName: string;
};

const closetDir = new Directory(Paths.document, "closet");
const indexFile = new File(closetDir, "items.json");

async function readIndex(): Promise<StoredItem[]> {
  if (!indexFile.exists) return [];

  try {
    const parsed: unknown = JSON.parse(await indexFile.text());
    if (!Array.isArray(parsed)) return [];

    // normalise every item so items saved before the tags existed still load
    return parsed.map((raw: StoredItem) => ({
      ...normalizeDetails(raw),
      id: raw.id,
      createdAt: raw.createdAt,
      fileName: raw.fileName,
    }));
  } catch {
    return [];
  }
}

function writeIndex(items: StoredItem[]) {
  if (!indexFile.exists) indexFile.create({ intermediates: true });
  indexFile.write(JSON.stringify(items));
}

function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Returns null when the image file has gone missing, so callers can skip the item
function toClosetItem(stored: StoredItem): ClosetItem | null {
  const { id, createdAt, fileName, ...details } = stored;
  const image = new File(closetDir, fileName);
  if (!image.exists) return null;

  return { ...details, id, createdAt, imgUri: image.uri };
}

function indexOfItem(stored: StoredItem[], id: string): number {
  const index = stored.findIndex((item) => item.id === id);
  if (index === -1) throw new Error("This item no longer exists.");
  return index;
}

export async function getClosetItems(): Promise<ClosetItem[]> {
  const stored = await readIndex();
  const items: ClosetItem[] = [];

  for (const entry of stored) {
    const item = toClosetItem(entry);
    if (item) items.push(item);
  }

  return items.sort((a, b) => b.createdAt - a.createdAt); // newest first
}

export async function getClosetItem(id: string): Promise<ClosetItem | null> {
  const stored = await readIndex();
  const entry = stored.find((item) => item.id === id);
  return entry ? toClosetItem(entry) : null;
}

export async function addClosetItem({
  imgUri,
  ...input
}: NewClosetItem): Promise<ClosetItem> {
  closetDir.create({ intermediates: true, idempotent: true });

  const id = newId();
  const source = new File(imgUri);
  const image = new File(closetDir, `${id}${source.extension || ".jpg"}`);
  await source.copy(image);

  // the index stores the file name, not the uri, because the app's document path can change
  const details = normalizeDetails(input);
  const createdAt = Date.now();
  writeIndex([
    ...(await readIndex()),
    { ...details, id, createdAt, fileName: image.name },
  ]);

  return { ...details, id, createdAt, imgUri: image.uri };
}

export async function updateClosetItem(
  id: string,
  changes: ClothingItemUpdate,
): Promise<ClosetItem> {
  const stored = await readIndex();
  const index = indexOfItem(stored, id);
  const current = stored[index];

  const next: StoredItem = {
    ...applyUpdate(current, changes),
    id: current.id,
    createdAt: current.createdAt,
    fileName: current.fileName,
  };
  stored[index] = next;
  writeIndex(stored);

  const item = toClosetItem(next);
  if (!item) throw new Error("This item's photo is missing.");
  return item;
}

// Swaps the photo for a new file and removes the old one from disk
export async function replaceClosetItemImage(
  id: string,
  sourceUri: string,
): Promise<ClosetItem> {
  const stored = await readIndex();
  const index = indexOfItem(stored, id);
  const current = stored[index];

  const source = new File(sourceUri);
  const image = new File(
    closetDir,
    `${id}-${Date.now()}${source.extension || ".jpg"}`,
  );
  await source.copy(image);

  stored[index] = { ...current, fileName: image.name };
  writeIndex(stored);

  const oldImage = new File(closetDir, current.fileName);
  if (oldImage.exists) oldImage.delete();

  const item = toClosetItem(stored[index]);
  if (!item) throw new Error("The new photo couldn't be saved.");
  return item;
}

export async function deleteClosetItem(id: string): Promise<void> {
  const stored = await readIndex();
  const target = stored.find((item) => item.id === id);
  if (!target) return;

  writeIndex(stored.filter((item) => item.id !== id));

  const image = new File(closetDir, target.fileName);
  if (image.exists) image.delete();
}
