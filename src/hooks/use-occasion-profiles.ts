import { OCCASION_PRESETS } from "@/constants/presets";
import {
  loadOccasionProfiles,
  saveOccasionProfiles,
} from "@/services/occasion-profiles";
import type { OccasionProfile } from "@/types";
import { useCallback, useEffect, useState } from "react";

export function useOccasionProfiles() {
  const [profiles, setProfiles] = useState<OccasionProfile[]>(OCCASION_PRESETS);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setLoadError(null);

    try {
      setProfiles(await loadOccasionProfiles());
    } catch {
      setLoadError("Couldn’t load your saved occasion profiles. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const save = useCallback(async (nextProfiles: OccasionProfile[]) => {
    setSaveError(null);
    try {
      await saveOccasionProfiles(nextProfiles);
      setProfiles(nextProfiles);
      return true;
    } catch {
      setSaveError("Couldn’t save your changes. Please try again.");
      return false;
    }
  }, []);

  return { profiles, loading, loadError, saveError, reload, save };
}
