import { users } from "@/lib/db/schema";
import { db } from "@/server/db/client";

export interface UpsertUserInput {
  clerkUserId: string;
  email: string | null;
}

export async function upsertUser(input: UpsertUserInput): Promise<void> {
  if (typeof input.clerkUserId !== "string" || input.clerkUserId.length === 0) {
    throw new Error("upsertUser requires a non-empty clerkUserId.");
  }

  try {
    await db
      .insert(users)
      .values({
        userId: input.clerkUserId,
        email: input.email,
      })
      .onConflictDoUpdate({
        target: users.userId,
        set:
          input.email === null
            ? { updatedAt: new Date() }
            : { email: input.email, updatedAt: new Date() },
      });
  } catch (error) {
    console.error("[user-service] upsertUser failed:", error);
    throw new Error(
      "We couldn't save your account right now. Please try again in a moment.",
    );
  }
}
