import { useAuth } from "@clerk/expo";
import { useCallback, useEffect, useState } from "react";

import {
  getClosetItem,
  updateClosetItem,
} from "@/services/api-closet";
import type { ClosetItemType, ClosetItemUpdate } from "@/types";

export function useClosetItem(id: string) {
  const { getToken } = useAuth();
  const [item, setItem] = useState<ClosetItemType | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">(
    "loading",
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    setError(null);

    getClosetItem(id, getToken)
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
  }, [getToken, id]);

  // Errors are thrown so the caller can show them next to the field being edited
  const save = useCallback(
    async (changes: ClosetItemUpdate) => {
      const updated = await updateClosetItem(id, getToken, changes);
      setItem(updated);
    },
    [getToken, id],
  );

  const changePhoto = useCallback(
    async (uri: string) => {
      const updated = await updateClosetItem(id, getToken, { imgUri: uri });
      setItem(updated);
    },
    [getToken, id],
  );

  return { item, status, error, save, changePhoto };
}
