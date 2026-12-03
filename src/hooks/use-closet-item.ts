import { useCallback, useEffect, useState } from "react";

import {
  getClosetItem,
  updateClosetItem,
  type ClosetItemUpdate,
} from "@/services/api-closet";
import type { ClosetItemType } from "@/types";

export function useClosetItem(id: string) {
  const [item, setItem] = useState<ClosetItemType | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">(
    "loading",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setError(null);

    getClosetItem(id)
      .then((found) => {
        if (cancelled) return;
        setItem(found);
        setStatus(found ? "ready" : "missing");
      })
      .catch((reason: unknown) => {
        if (cancelled) return;
        setError(
          reason instanceof Error ? reason.message : "Unable to load item.",
        );
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Errors are thrown so the caller can show them next to the field being edited
  const save = useCallback(
    async (changes: ClosetItemUpdate) => {
      const updated = await updateClosetItem(id, changes);
      setItem(updated);
    },
    [id],
  );

  const changePhoto = useCallback(
    async (uri: string) => {
      const updated = await updateClosetItem(id, { imgUri: uri });
      setItem(updated);
    },
    [id],
  );

  return { item, status, error, save, changePhoto };
}
