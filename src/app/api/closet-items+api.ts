import { ensureAuthenticatedUser } from "@/server/auth/ensure-user";
import {
  createClosetItem,
  listClosetItems,
} from "@/server/services/closet-item-service";
import { parseCreateClosetItemInput } from "@/server/services/closet-item-validation";

export async function GET(request: Request): Promise<Response> {
  const userId = await ensureAuthenticatedUser(request);
  try {
    return Response.json(await listClosetItems(userId));
  } catch (error) {
    console.error("[api/closet-items] failed to list items:", error);
    return Response.json(
      { error: "Unable to load your closet right now." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  const userId = await ensureAuthenticatedUser(request);

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const input = parseCreateClosetItemInput(body);
  if (!input) {
    return Response.json(
      { error: "Closet item fields are invalid." },
      { status: 400 },
    );
  }

  try {
    const item = await createClosetItem(userId, input);
    return Response.json(item, { status: 201 });
  } catch (error) {
    console.error("[api/closet-items] failed to create item:", error);
    return Response.json(
      { error: "Unable to save this item right now." },
      { status: 500 },
    );
  }
}
