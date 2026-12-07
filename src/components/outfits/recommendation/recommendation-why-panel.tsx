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
import { WeatherProtectionResult } from "@/types/weather";
import Ionicons from "@react-native-vector-icons/ionicons";
import type { Slot } from "./recommendation-card";
import {
  FORECAST_COLORS,
  TONE_COLORS,
  tintFor,
  toneFromUnit,
  type Tone,
} from "./recommendation-presentation";
import { styles } from "./recommendation-styles";

type ChipItem = { label: string; matched: boolean };
type ForecastLevel = 1 | 2 | 3;
type ForecastKey = "warmth" | "rain" | "wind";

type ForecastRow = {
  key: ForecastKey;
  label: string;
  detail: string; // what this row is measured against
  level: ForecastLevel;
  tone: Tone;
};

type AboutRow = {
  label: string;
  value: string;
  note?: string; // short plain-language qualifier
  tone?: Tone; // set only when the scorer gave a verdict
};

type WhyData = {
  styles: ChipItem[] | null;
  formalities: ChipItem[] | null;
  about: AboutRow[];
  forecast: {
    title: string;
    hint: string;
    tone: Tone | "none";
    rows: ForecastRow[];
  };
};

const MAIN_SLOTS: Slot[] = ["onePiece", "top", "bottom", "footwear"];

const LEVEL_WORDS: Record<ForecastLevel, string> = {
  1: "needs work",
  2: "okay",
  3: "good",
};

const FORECAST_TITLES: Record<ForecastLevel, string> = {
  3: "Well covered",
  2: "Some protection",
  1: "Needs more protection",
};

const FORECAST_HINTS: Record<ForecastKey, string> = {
  warmth: "Adjust the warmth of your layers for the temperature.",
  rain: "Add something water resistant.",
  wind: "Add a wind-resistant layer.",
};

// Adjust keys to match your color scheme names.
const SCHEME_NOTES: Record<string, string> = {
  monochromatic: "Shades of one color, a clean look",
  analogous: "Neighboring colors, a calm look",
  complementary: "Opposite colors, a bold contrast",
  triadic: "Three evenly spaced colors, a playful look",
  neutral: "Neutral tones that go with everything",
};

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
      return "Balanced";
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

function countMatched(chips: ChipItem[]): number {
  return chips.filter((c) => c.matched).length;
}

function levelFor(score: number): ForecastLevel {
  if (score >= 0.8) return 3;
  if (score >= 0.5) return 2;
  return 1;
}

// Units follow OpenWeather imperial: °F, mph, and rain/snow in mm/h.
function getForecastRows(w: WeatherProtectionResult): ForecastRow[] {
  const rows: ForecastRow[] = [
    {
      key: "warmth",
      label: "Warmth",
      detail: `Feels like ${Math.round(w.feelsLike)}°`,
      level: levelFor(w.warmth),
      tone: toneFromUnit(w.warmth),
    },
  ];

  if (w.precipitation.volume > 0) {
    rows.push({
      key: "rain",
      label: w.precipitation.kind === "snow" ? "Snow" : "Rain",
      detail: `${w.precipitation.volume.toFixed(1)} mm/h expected`,
      level: levelFor(w.rain),
      tone: toneFromUnit(w.rain),
    });
  }

  if (w.weights.wind > 0) {
    rows.push({
      key: "wind",
      label: "Wind",
      detail: `${Math.round(w.windSpeed)} mph`,
      level: levelFor(w.wind),
      tone: toneFromUnit(w.wind),
    });
  }

  return rows;
}

function getForecastData(
  weather: WeatherProtectionResult | null,
): WhyData["forecast"] {
  if (weather === null) {
    return {
      title: "No forecast yet",
      hint: "Weather wasn't factored into this pick.",
      tone: "none",
      rows: [],
    };
  }

  const rows = getForecastRows(weather);
  const worst = rows.reduce((a, b) => (b.level < a.level ? b : a));

  let hint: string;
  if (worst.level < 3) {
    hint = FORECAST_HINTS[worst.key];
  } else if (weather.penalty < 1) {
    hint = "Some pieces aren't suited to the conditions.";
  } else {
    hint = "Suits today's forecast.";
  }

  return {
    title: FORECAST_TITLES[levelFor(weather.score)],
    hint,
    tone: toneFromUnit(weather.score),
    rows,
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

  const styleChips =
    breakdown.styleRelevance !== null && occasion.preferredStyles.length
      ? getChips(occasion.preferredStyles, items, (i) => i.styles)
      : null;

  const formalityChips =
    breakdown.formality !== null && occasion.preferredFormalities.length
      ? getChips(occasion.preferredFormalities, items, (i) => i.formalities)
      : null;

  const about: AboutRow[] = [];

  if (breakdown.colorHarmony.scheme) {
    about.push({
      label: "Color scheme",
      value: formatMatchValue(breakdown.colorHarmony.scheme),
      note: SCHEME_NOTES[breakdown.colorHarmony.scheme],
    });
  }

  about.push({
    label: "Silhouette",
    value: getShapeDescription(breakdown.silhouette.shape),
    note: breakdown.silhouette.notes.join("\n") || undefined,
    tone: toneFromUnit(breakdown.silhouette.score),
  });

  const materials = [
    ...new Set(
      items.flatMap((item) =>
        (item.materials ?? []).filter((m) => m !== "other"),
      ),
    ),
  ];
  if (materials.length) {
    const compat = breakdown.materialCompatibility;
    about.push({
      label: "Materials",
      value: materials.map(formatMatchValue).join(" · "),
      note: compat?.notes.join("\n") || undefined,
      tone: compat ? toneFromUnit(compat.score) : undefined,
    });
  }

  const forecast = getForecastData(breakdown.weatherProtection);

  return {
    styles: styleChips,
    formalities: formalityChips,
    about,
    forecast,
  };
}

// --------------------------------------------------
function LevelDots({
  level,
  tone,
  label,
}: {
  level: ForecastLevel;
  tone: Tone;
  label: string;
}) {
  const theme = useTheme();

  return (
    <View accessible accessibilityLabel={label} style={styles.levelDots}>
      {[1, 2, 3].map((n) => (
        <View
          key={n}
          style={[
            styles.levelDot,
            {
              backgroundColor:
                n <= level ? TONE_COLORS[tone] : theme.backgroundForeground,
            },
          ]}
        />
      ))}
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
      accessibilityLabel={`${label}${matched ? ", your outfit has it" : ", not in this outfit"}`}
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
        <Ionicons name="checkmark" size={14} color={theme.background} />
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
        {`${title} · ${countMatched(chips)} of ${chips.length} matched`}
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
            <SectionHeader title="Forecast" />
            <View style={styles.forecastBlock}>
              <ThemedText
                type="smallBold"
                style={[styles.forecastTitle, { color: forecastColor }]}
              >
                {why.forecast.title}
              </ThemedText>

              {why.forecast.rows.map((row) => (
                <View key={row.key} style={styles.forecastRow}>
                  <View style={styles.forecastRowText}>
                    <ThemedText type="small">{row.label}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {row.detail}
                    </ThemedText>
                  </View>
                  <LevelDots
                    level={row.level}
                    tone={row.tone}
                    label={`${row.label}, ${row.detail}: ${LEVEL_WORDS[row.level]}`}
                  />
                </View>
              ))}

              <ThemedText type="small" themeColor="textSecondary">
                {why.forecast.hint}
              </ThemedText>
            </View>
          </View>

          <View style={styles.whySection}>
            <SectionHeader title="About this outfit" />
            {why.about.map((row, i) => (
              <View key={row.label}>
                {i > 0 ? <Divider /> : null}
                <View style={styles.aboutRow}>
                  <ThemedText type="small" themeColor="textSecondary">
                    {row.label}
                  </ThemedText>
                  <View style={styles.aboutValueBlock}>
                    <ThemedText type="smallBold" style={styles.aboutValue}>
                      {row.value}
                    </ThemedText>
                    {row.note ? (
                      <ThemedText
                        type="small"
                        themeColor={row.tone ? undefined : "textSecondary"}
                        style={[
                          styles.aboutNote,
                          row.tone && { color: FORECAST_COLORS[row.tone] },
                        ]}
                      >
                        {row.note}
                      </ThemedText>
                    ) : null}
                  </View>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

// --------------------------------------------------
