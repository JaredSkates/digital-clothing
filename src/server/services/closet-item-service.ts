import { and, desc, eq, isNull } from "drizzle-orm";

import { db } from "@/server/db/client";
import { ClosetItem } from "@/lib/db/schema";
import type { ClosetItemUpdate, CreateClosetItemInput } from "@/types";

export async function listClosetItems(userId: string) {
  return db
    .select()
    .from(ClosetItem)
    .where(and(eq(ClosetItem.userId, userId), isNull(ClosetItem.deletedAt)))
    .orderBy(desc(ClosetItem.createdAt));
}

export async function getClosetItem(userId: string, id: string) {
  const [item] = await db
    .select()
    .from(ClosetItem)
    .where(
      and(
        eq(ClosetItem.id, id),
        eq(ClosetItem.userId, userId),
        isNull(ClosetItem.deletedAt),
      ),
    )
    .limit(1);

  return item ?? null;
}

export async function createClosetItem(
  userId: string,
  input: CreateClosetItemInput,
) {
  const [item] = await db
    .insert(ClosetItem)
    .values({ ...input, userId })
    .returning();

  if (!item) {
    throw new Error("The new closet item could not be loaded.");
  }

  return item;
}

export async function updateClosetItem(
  userId: string,
  id: string,
  changes: ClosetItemUpdate,
) {
  const [item] = await db
    .update(ClosetItem)
    .set({ ...changes, updatedAt: new Date() })
    .where(
      and(
        eq(ClosetItem.id, id),
        eq(ClosetItem.userId, userId),
        isNull(ClosetItem.deletedAt),
      ),
    )
    .returning();

  return item ?? null;
}

export async function deleteClosetItem(userId: string, id: string) {
  const [item] = await db
    .update(ClosetItem)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(
      and(
        eq(ClosetItem.id, id),
        eq(ClosetItem.userId, userId),
        isNull(ClosetItem.deletedAt),
      ),
    )
    .returning({ id: ClosetItem.id });

  return item !== undefined;
}
