import { useAuth } from "@clerk/expo";
import { fetchClosetItems } from "@/services/api-closet";
import type { ClosetItemType } from "@/types";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export function useClosetItems() {
  const { getToken } = useAuth();
  const [items, setItems] = useState<ClosetItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      setItems(await fetchClosetItems(getToken));
    } catch (reason) {
      setItems([]);
      setError(
        reason instanceof Error
          ? reason.message
          : "Unable to load your closet.",
      );
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return { items, loading, error, reload };
}
