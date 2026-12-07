import { SUB_CATEGORIES } from "@/constants/closet";
import { ensureAuthenticatedUser } from "@/server/auth/ensure-user";
import {
  deleteClosetItem,
  getClosetItem,
  updateClosetItem,
} from "@/server/services/closet-item-service";
import { parseClosetItemUpdate } from "@/server/services/closet-item-validation";

function getItemId(request: Request): string | null {
  const id = new URL(request.url).pathname.split("/").at(-1);
  return id &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      id,
    )
    ? id
    : null;
}

export async function GET(request: Request): Promise<Response> {
  const userId = await ensureAuthenticatedUser(request);
  const id = getItemId(request);
  if (!id) return Response.json({ error: "Invalid item ID." }, { status: 400 });

  try {
    const item = await getClosetItem(userId, id);
    return item
      ? Response.json(item)
      : Response.json({ error: "Closet item not found." }, { status: 404 });
  } catch (error) {
    console.error("[api/closet-items] failed to load item:", error);
    return Response.json(
      { error: "Unable to load this item right now." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request): Promise<Response> {
  const userId = await ensureAuthenticatedUser(request);
  const id = getItemId(request);
  if (!id) return Response.json({ error: "Invalid item ID." }, { status: 400 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const changes = parseClosetItemUpdate(body);
  if (!changes) {
    return Response.json(
      { error: "Closet item changes are invalid." },
      { status: 400 },
    );
  }

  try {
    const currentItem = await getClosetItem(userId, id);
    if (!currentItem) {
      return Response.json(
        { error: "Closet item not found." },
        { status: 404 },
      );
    }

    const category = changes.category ?? currentItem.category;
    const subCategory = changes.subCategory ?? currentItem.subCategory;
    if (!(SUB_CATEGORIES[category] as readonly string[]).includes(subCategory)) {
      return Response.json(
        { error: "Subcategory does not match the selected category." },
        { status: 400 },
      );
    }

    const item = await updateClosetItem(userId, id, changes);
    return item
      ? Response.json(item)
      : Response.json({ error: "Closet item not found." }, { status: 404 });
  } catch (error) {
    console.error("[api/closet-items] failed to update item:", error);
    return Response.json(
      { error: "Unable to update this item right now." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request): Promise<Response> {
  const userId = await ensureAuthenticatedUser(request);
  const id = getItemId(request);
  if (!id) return Response.json({ error: "Invalid item ID." }, { status: 400 });

  try {
    const deleted = await deleteClosetItem(userId, id);
    return deleted
      ? new Response(null, { status: 204 })
      : Response.json({ error: "Closet item not found." }, { status: 404 });
  } catch (error) {
    console.error("[api/closet-items] failed to delete item:", error);
    return Response.json(
      { error: "Unable to delete this item right now." },
      { status: 500 },
    );
  }
}
