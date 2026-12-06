import { useMemo } from "react";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { useTheme } from "@/hooks/use-theme";
import type {
  ClosetItemType,
  OccasionProfile,
  ScoredOutfit,
  SilhouetteShape,
} from "@/types";
import Ionicons from "@react-native-vector-icons/ionicons";
import {
  FORECAST_COLORS,
  TONE_COLORS,
  tintFor,
  toneFromUnit,
  type Tone,
} from "./recommendation-presentation";
import { styles } from "./recommendation-styles";
import type { Slot } from "./recommendation-card";

type ChipItem = { label: string; matched: boolean };

type WhyData = {
  styles: ChipItem[] | null;
  formalities: ChipItem[] | null;
  about: { label: string; value: string }[];
  forecast: {
    title: string;
    hint: string;
    tone: Tone | "none";
    score: number | null;
  };
};

const MAIN_SLOTS: Slot[] = ["onePiece", "top", "bottom", "footwear"];

function getItems(candidate: ScoredOutfit, slots: Slot[]) {
  return slots.flatMap((slot) => {
    const item = candidate.outfit[slot];
    return item ? [{ slot, item }] : [];
  });
}

function formatMatchValue(value: string): string {
  return value
    .replaceAll("-", " ")
    .replace(/^./, (firstLetter) => firstLetter.toUpperCase());
}

function getShapeDescription(shape: SilhouetteShape): string {
  switch (shape) {
    case "top-heavy":
      return "Top heavy";
    case "bottom-heavy":
      return "Bottom heavy";
    default:
      return "Balanced proportions";
  }
}

function getChips(
  preferred: string[],
  items: ClosetItemType[],
  getter: (item: ClosetItemType) => string[] | undefined,
): ChipItem[] {
  return preferred.map((entry) => ({
    label: formatMatchValue(entry),
    matched: items.some((item) => getter(item)?.includes(entry)),
  }));
}

function getForecastData(
  weather: number | null,
  hasOuterwear: boolean,
): WhyData["forecast"] {
  if (weather === null) {
    return {
      title: "No forecast yet",
      hint: "Weather wasn't factored into this pick.",
      tone: "none",
      score: null,
    };
  }

  const tone = toneFromUnit(weather);

  if (weather >= 0.75) {
    return {
      title: "Well covered",
      hint: "Suits today's forecast.",
      tone,
      score: weather,
    };
  }

  if (weather >= 0.5) {
    return {
      title: "Some protection",
      hint: hasOuterwear
        ? "Fine for today, though a warmer layer wouldn't hurt."
        : "Fine for today, but a light layer could help.",
      tone,
      score: weather,
    };
  }

  return {
    title: "Needs more protection",
    hint: hasOuterwear
      ? "Try a warmer or more weatherproof layer."
      : "Add an outerwear layer.",
    tone,
    score: weather,
  };
}

function getWhyData(
  candidate: ScoredOutfit,
  occasion: OccasionProfile,
): WhyData {
  const items = getItems(candidate, ["outerwear", ...MAIN_SLOTS]).map(
    ({ item }) => item,
  );
  const { breakdown } = candidate;

  const styles =
    breakdown.styleRelevance !== null && occasion.preferredStyles.length
      ? getChips(occasion.preferredStyles, items, (i) => i.styles)
      : null;

  const formalities =
    breakdown.formality !== null && occasion.preferredFormalities.length
      ? getChips(occasion.preferredFormalities, items, (i) => i.formalities)
      : null;

  const about: WhyData["about"] = [];

  if (breakdown.colorHarmony.scheme) {
    about.push({
      label: "Color scheme",
      value: formatMatchValue(breakdown.colorHarmony.scheme),
    });
  }

  about.push({
    label: "Silhouette",
    value: getShapeDescription(breakdown.silhouette.shape),
  });

  const materials = [
    ...new Set(
      items.flatMap((item) =>
        (item.materials ?? []).filter((m) => m !== "other"),
      ),
    ),
  ];
  if (materials.length) {
    about.push({
      label: "Materials",
      value: materials.map(formatMatchValue).join(" · "),
    });
  }

  const forecast = getForecastData(
    breakdown.weatherProtection,
    Boolean(candidate.outfit.outerwear),
  );

  return { styles, formalities, about, forecast };
}

// --------------------------------------------------
function ProgressBar({ value, tone }: { value: number; tone: Tone }) {
  const theme = useTheme();
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);

  return (
    <View
      style={[
        styles.progressTrack,
        { backgroundColor: theme.backgroundForeground },
      ]}
    >
      <View
        style={[
          styles.progressFill,
          { width: `${pct}%`, backgroundColor: TONE_COLORS[tone] },
        ]}
      />
    </View>
  );
}

function Divider() {
  const theme = useTheme();
  return (
    <View
      style={[styles.divider, { backgroundColor: theme.backgroundForeground }]}
    />
  );
}

function SectionHeader({ title }: { title: string }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.sectionHeader,
        { borderBottomColor: theme.backgroundForeground },
      ]}
    >
      <ThemedText
        type="smallBold"
        themeColor="textSecondary"
        style={styles.sectionLabel}
      >
        {title}
      </ThemedText>
    </View>
  );
}

function Chip({ label, matched }: ChipItem) {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityLabel={`${label}${matched ? ", your outfit has it" : ""}`}
      style={[
        styles.chip,
        matched
          ? {
              backgroundColor: theme.selection,
              borderColor: theme.selection,
            }
          : {
              backgroundColor: "transparent",
              borderColor: tintFor(
                theme.textSecondary,
                theme.backgroundForeground,
                "66",
              ),
            },
      ]}
    >
      {matched ? (
        <Ionicons name="checkmark" size={14} color={theme.backgroundCard} />
      ) : null}
      <ThemedText
        type="small"
        style={{ color: matched ? theme.background : theme.textSecondary }}
      >
        {label}
      </ThemedText>
    </View>
  );
}

function ChipGroup({ title, chips }: { title: string; chips: ChipItem[] }) {
  return (
    <View style={styles.chipGroup}>
      <ThemedText type="small" themeColor="textSecondary">
        {title}
      </ThemedText>
      <View style={styles.chipRow}>
        {chips.map((chip) => (
          <Chip key={chip.label} {...chip} />
        ))}
      </View>
    </View>
  );
}

export function WhyPanel({
  candidate,
  occasion,
  expanded,
  onToggle,
}: {
  candidate: ScoredOutfit;
  occasion: OccasionProfile;
  expanded: boolean;
  onToggle: () => void;
}) {
  const theme = useTheme();
  const why = useMemo(
    () => getWhyData(candidate, occasion),
    [candidate, occasion],
  );
  const hasWants = Boolean(why.styles || why.formalities);
  const forecastColor =
    why.forecast.tone === "none"
      ? theme.textSecondary
      : FORECAST_COLORS[why.forecast.tone];

  return (
    <View
      style={[
        styles.whyPanel,
        {
          backgroundColor: theme.background,
          borderColor: theme.backgroundForeground,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Why this pick"
        accessibilityHint="Shows how this outfit lines up with the occasion"
        accessibilityState={{ expanded }}
        onPress={onToggle}
        style={({ pressed }) => [styles.whyHeader, pressed && styles.pressed]}
      >
        <View style={styles.whyHeaderLeft}>
          <Ionicons name="bulb-outline" size={20} color={theme.textSecondary} />
          <ThemedText type="smallBold" style={styles.whyTitle}>
            Why this pick
          </ThemedText>
        </View>
        <Ionicons
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color={theme.textSecondary}
        />
      </Pressable>

      {expanded ? (
        <View style={styles.whyContent}>
          <Divider />

          {hasWants ? (
            <View style={styles.whySection}>
              <SectionHeader title="Matches Occasion" />
              {why.styles ? (
                <ChipGroup title="Style" chips={why.styles} />
              ) : null}
              {why.styles && why.formalities ? <Divider /> : null}
              {why.formalities ? (
                <ChipGroup title="Formality" chips={why.formalities} />
              ) : null}
            </View>
          ) : null}

          <View style={styles.whySection}>
            <SectionHeader title="About this outfit" />
            {why.about.map((row, i) => (
              <View key={row.label}>
                {i > 0 ? <Divider /> : null}
                <View style={styles.aboutRow}>
                  <ThemedText type="small" themeColor="textSecondary">
                    {row.label}
                  </ThemedText>
                  <ThemedText type="smallBold" style={styles.aboutValue}>
                    {row.value}
                  </ThemedText>
                </View>
              </View>
            ))}
          </View>

          <View style={styles.whySection}>
            <SectionHeader title="Forecast" />
            <View style={styles.forecastBlock}>
              <View style={styles.forecastTitleRow}>
                <ThemedText
                  type="smallBold"
                  style={[styles.forecastTitle, { color: forecastColor }]}
                >
                  {why.forecast.title}
                </ThemedText>
                {why.forecast.score !== null ? (
                  <ThemedText type="small" themeColor="textSecondary">
                    {Math.round(why.forecast.score * 100)}%
                  </ThemedText>
                ) : null}
              </View>
              {why.forecast.score !== null && why.forecast.tone !== "none" ? (
                <ProgressBar
                  value={why.forecast.score}
                  tone={why.forecast.tone}
                />
              ) : null}
              <ThemedText type="small" themeColor="textSecondary">
                {why.forecast.hint}
              </ThemedText>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

// --------------------------------------------------
