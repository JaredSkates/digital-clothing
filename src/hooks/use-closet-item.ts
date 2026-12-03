import { useCallback, useEffect, useState } from "react";

import {
  getClosetItem,
  replaceClosetItemImage,
  updateClosetItem,
} from "@/services/closet-storage";
import { ClosetItem, ClothingItemUpdate } from "@/types/clothing";

export function useClosetItem(id: string) {
  const [item, setItem] = useState<ClosetItem | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing">(
    "loading",
  );

  useEffect(() => {
    let cancelled = false;

    getClosetItem(id)
      .then((found) => {
        if (cancelled) return;
        setItem(found);
        setStatus(found ? "ready" : "missing");
      })
      .catch(() => {
        if (!cancelled) setStatus("missing");
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Errors are thrown so the caller can show them next to the field being edited
  const save = useCallback(
    async (changes: ClothingItemUpdate) => {
      setItem(await updateClosetItem(id, changes));
    },
    [id],
  );

  const changePhoto = useCallback(
    async (uri: string) => {
      setItem(await replaceClosetItemImage(id, uri));
    },
    [id],
  );

  return { item, status, save, changePhoto };
}
