import { OCCASION_PRESETS } from "@/constants/presets";
import {
  FORMALITIES,
  STYLES,
  SUB_CATEGORIES,
} from "@/constants/closet";
import type { OccasionProfile } from "@/types";
import Storage from "expo-sqlite/kv-store";

const STORAGE_KEY = "occasion-profiles-v1";
const knownSubCategories = new Set<string>(Object.values(SUB_CATEGORIES).flat());
const knownFormalities = new Set<string>(FORMALITIES);
const knownStyles = new Set<string>(STYLES);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

function isOccasionProfile(value: unknown): value is OccasionProfile {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    (value.strict === undefined || typeof value.strict === "boolean") &&
    isStringArray(value.bannedSubCategories) &&
    value.bannedSubCategories.every((entry) => knownSubCategories.has(entry)) &&
    (value.bannedItemIds === undefined || isStringArray(value.bannedItemIds)) &&
    isStringArray(value.preferredFormalities) &&
    value.preferredFormalities.every((entry) => knownFormalities.has(entry)) &&
    isStringArray(value.preferredStyles) &&
    value.preferredStyles.every((entry) => knownStyles.has(entry))
  );
}

function withCurrentDefaults(profiles: OccasionProfile[]): OccasionProfile[] {
  const existingIds = new Set(profiles.map((profile) => profile.id));
  const missingDefaults = OCCASION_PRESETS.filter(
    (profile) => !existingIds.has(profile.id),
  );
  return [...profiles, ...missingDefaults];
}

export async function loadOccasionProfiles(): Promise<OccasionProfile[]> {
  const serialized = await Storage.getItem(STORAGE_KEY);
  if (serialized === null) {
    return OCCASION_PRESETS.map((profile) => ({
      ...profile,
      bannedSubCategories: [...profile.bannedSubCategories],
      preferredFormalities: [...profile.preferredFormalities],
      preferredStyles: [...profile.preferredStyles],
    }));
  }

  const parsed: unknown = JSON.parse(serialized);
  if (!Array.isArray(parsed) || !parsed.every(isOccasionProfile)) {
    throw new Error("Saved occasion preferences have an invalid format.");
  }

  return withCurrentDefaults(parsed);
}

export async function saveOccasionProfiles(
  profiles: OccasionProfile[],
): Promise<void> {
  await Storage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}
