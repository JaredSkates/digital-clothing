import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { getClosetItems } from "@/services/closet-storage";
import { ClosetItem } from "@/types/clothing";

export function useCloset() {
  const [items, setItems] = useState<ClosetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      setError(null);
      setItems(await getClosetItems());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load closet");
    } finally {
      setLoading(false);
    }
  }, []);

  // Runs every time the screen comes into focus, so a new, edited or deleted item
  // shows up as soon as you land back on the Closet tab.
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  return { items, loading, error, reload };
}
