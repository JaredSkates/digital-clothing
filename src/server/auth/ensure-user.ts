import { requireAuth } from "@/server/auth/require-auth";
import { upsertUser } from "@/server/services/user-service";

export async function ensureAuthenticatedUser(
  request: Request,
): Promise<string> {
  const { userId, claims } = await requireAuth(request);
  const email =
    typeof claims.email === "string" && claims.email.length > 0
      ? claims.email
      : null;

  await upsertUser({ clerkUserId: userId, email });
  return userId;
}
