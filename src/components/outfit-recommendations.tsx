import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Skeleton } from "@/components/ui/skeleton";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { scoreCandidateOutfits } from "@/lib/outfit/generator";
import type {
  ClosetItemType,
  OccasionProfile,
  OutfitScoreBreakdown,
  ScoredOutfit,
} from "@/types";
import type { ForecastDetails } from "@/types/weather";
import Ionicons from "@react-native-vector-icons/ionicons";

type Props = {
  closet: ClosetItemType[];
  occasion: OccasionProfile;
  weather?: ForecastDetails;
  loading: boolean;
  error: string | null;
  onAddItems: () => void;
  onRetry: () => void;
  onWear?: (candidate: ScoredOutfit) => void;
  onTryOn?: (candidate: ScoredOutfit) => void;
};

type Slot = keyof ScoredOutfit["outfit"];

const SCORE_LABELS: Array<[keyof OutfitScoreBreakdown, string]> = [
  ["styleRelevance", "Style"],
  ["formality", "Occasion"],
  ["weatherProtection", "Weather"],
  ["colorHarmony", "Color"],
  ["silhouette", "Shape"],
  ["materialCompatibility", "Materials"],
];

const SLOT_LABELS: Record<Slot, string> = {
  outerwear: "Layer",
  onePiece: "One-piece",
  top: "Top",
  bottom: "Bottom",
  footwear: "Footwear",
  accessory: "Accessory",
};

// Everything except the layer sits in the right-hand column of the pick card.
const MAIN_SLOTS: Slot[] = ["onePiece", "top", "bottom", "footwear"];
const ALL_SLOTS: Slot[] = ["outerwear", ...MAIN_SLOTS, "accessory"];

function getScore(
  value: OutfitScoreBreakdown[keyof OutfitScoreBreakdown],
): number | null {
  if (value === null) return null;
  if (typeof value === "number") return value;
  return value.score;
}

function scorePercent(score: number): string {
  return `${Math.round(score * 100)}%`;
}

function getOutfitSignature(candidate: ScoredOutfit): string {
  return Object.values(candidate.outfit)
    .filter((item): item is ClosetItemType => Boolean(item))
    .map((item) => item.id)
    .sort()
    .join(":");
}

function getTopRecommendations(
  closet: ClosetItemType[],
  occasion: OccasionProfile,
  weather?: ForecastDetails,
): ScoredOutfit[] {
  const seen = new Set<string>();

  return scoreCandidateOutfits(closet, occasion, weather)
    .sort((a, b) => b.score - a.score)
    .filter((candidate) => {
      const signature = getOutfitSignature(candidate);
      if (seen.has(signature)) return false;
      seen.add(signature);
      return true;
    })
    .slice(0, 3);
}

// Soft background tint taken from the garment's own color.
function tintFor(hex: string | undefined, fallback: string): string {
  return hex && /^#[0-9a-f]{6}$/i.test(hex) ? `${hex}24` : fallback;
}

function getItems(candidate: ScoredOutfit, slots: Slot[]) {
  return slots.flatMap((slot) => {
    const item = candidate.outfit[slot];
    return item ? [{ slot, item }] : [];
  });
}

function GarmentTile({
  slot,
  item,
  tall = false,
}: {
  slot: Slot;
  item: ClosetItemType;
  tall?: boolean;
}) {
  const theme = useTheme();
  const background = tintFor(item.colorHex, theme.backgroundSelected);
  const details = [
    item.fit,
    item.silhouette,
    item.materials?.filter((material) => material !== "other").join(", "),
  ]
    .filter(Boolean)
    .join(" · ");

  // Swap this swatch for an <Image> once closet items have photos.
  const swatch = (
    <View
      style={[
        tall ? styles.swatchLarge : styles.swatch,
        { backgroundColor: item.colorHex, borderColor: theme.textSecondary },
      ]}
    />
  );

  if (tall) {
    return (
      <View
        style={[styles.tile, styles.tileTall, { backgroundColor: background }]}
      >
        <ThemedText type="smallBold" themeColor="textSecondary">
          {SLOT_LABELS[slot]}
        </ThemedText>
        <View style={styles.tileCenter}>{swatch}</View>
        <View>
          <ThemedText type="smallBold" numberOfLines={2}>
            {item.name}
          </ThemedText>
          {details ? (
            <ThemedText
              type="small"
              themeColor="textSecondary"
              numberOfLines={2}
            >
              {details}
            </ThemedText>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View
      style={[styles.tile, styles.tileRow, { backgroundColor: background }]}
    >
      {swatch}
      <View style={styles.tileText}>
        <ThemedText type="small" themeColor="textSecondary">
          {SLOT_LABELS[slot]}
        </ThemedText>
        <ThemedText type="smallBold" numberOfLines={1}>
          {item.name}
        </ThemedText>
      </View>
    </View>
  );
}

function PickCard({
  candidate,
  index,
  occasionName,
  canShuffle,
  onShuffle,
  onWear,
  onTryOn,
}: {
  candidate: ScoredOutfit;
  index: number;
  occasionName: string;
  canShuffle: boolean;
  onShuffle: () => void;
  onWear?: () => void;
  onTryOn?: () => void;
}) {
  const theme = useTheme();
  const layer = candidate.outfit.outerwear;
  const accessory = candidate.outfit.accessory;
  const main = getItems(candidate, MAIN_SLOTS);
  const scores = SCORE_LABELS.flatMap(([key, label]) => {
    const score = getScore(candidate.breakdown[key]);
    return score === null ? [] : [{ key, label, score }];
  });
  const hasActions = Boolean(onWear || onTryOn);

  return (
    <ThemedView type="backgroundElement" style={[styles.card, styles.shadow]}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleRow}>
          <View
            accessible
            accessibilityLabel={`${scorePercent(candidate.score)} match`}
            style={[styles.ring, { borderColor: theme.primary }]}
          >
            <ThemedText type="smallBold">
              {Math.round(candidate.score * 100)}
            </ThemedText>
          </View>
          <View>
            <ThemedText type="subtitle">Today’s Pick</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {index === 0 ? "Best match" : `Option ${index + 1}`} for{" "}
              {occasionName}
            </ThemedText>
          </View>
        </View>
        {canShuffle ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Show another outfit"
            onPress={onShuffle}
            style={({ pressed }) => [
              styles.iconButton,
              { backgroundColor: theme.backgroundSelected },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="shuffle" size={20} color={theme.text} />
          </Pressable>
        ) : null}
      </View>

      {layer ? (
        <View style={styles.grid}>
          <GarmentTile slot="outerwear" item={layer} tall />
          <View style={styles.gridColumn}>
            {main.map(({ slot, item }) => (
              <GarmentTile key={slot} slot={slot} item={item} />
            ))}
          </View>
        </View>
      ) : (
        <View style={styles.gridColumn}>
          {main.map(({ slot, item }) => (
            <GarmentTile key={slot} slot={slot} item={item} />
          ))}
        </View>
      )}

      {accessory ? <GarmentTile slot="accessory" item={accessory} /> : null}

      {scores.length > 0 ? (
        <View style={styles.chips}>
          {scores.map(({ key, label, score }) => (
            <View
              key={key}
              style={[
                styles.chip,
                { backgroundColor: theme.backgroundSelected },
              ]}
            >
              <ThemedText type="smallBold">
                {label} {scorePercent(score)}
              </ThemedText>
            </View>
          ))}
        </View>
      ) : null}

      {candidate.breakdown.weatherProtection === null ? (
        <ThemedText type="small" themeColor="textSecondary">
          Weather wasn’t assessed because there’s no forecast.
        </ThemedText>
      ) : null}

      {/* Buttons only show once the parent passes a handler, so none are dead. */}
      {hasActions ? (
        <View style={styles.actions}>
          {onWear ? (
            <Pressable
              accessibilityRole="button"
              onPress={onWear}
              style={({ pressed }) => [
                styles.wearButton,
                { backgroundColor: theme.primary },
                pressed && styles.pressed,
              ]}
            >
              <ThemedText
                type="smallBold"
                themeColor="primaryText"
                style={styles.buttonText}
              >
                Wear this
              </ThemedText>
            </Pressable>
          ) : null}
          {onTryOn ? (
            <Pressable
              accessibilityRole="button"
              onPress={onTryOn}
              style={({ pressed }) => [
                styles.tryOnButton,
                onWear ? null : styles.wearButton,
                { backgroundColor: theme.backgroundSelected },
                pressed && styles.pressed,
              ]}
            >
              <Ionicons
                name="sparkles-outline"
                size={18}
                color={theme.primary}
              />
              <ThemedText
                type="smallBold"
                themeColor="primary"
                style={styles.buttonText}
              >
                Try On
              </ThemedText>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </ThemedView>
  );
}

function OptionRow({
  candidate,
  index,
  onPress,
}: {
  candidate: ScoredOutfit;
  index: number;
  onPress: () => void;
}) {
  const theme = useTheme();
  const items = getItems(candidate, ALL_SLOTS);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Show option ${index + 1}, ${scorePercent(candidate.score)} match`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.optionRow,
        styles.shadow,
        { backgroundColor: theme.backgroundElement },
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.optionSwatches}>
        {items.map(({ slot, item }) => (
          <View
            key={slot}
            style={[
              styles.swatchSmall,
              {
                backgroundColor: item.colorHex,
                borderColor: theme.textSecondary,
              },
            ]}
          />
        ))}
      </View>
      <View style={styles.optionText}>
        <ThemedText type="smallBold">Option {index + 1}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {scorePercent(candidate.score)} match
        </ThemedText>
      </View>
      <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
    </Pressable>
  );
}

function EmptyPickCard({
  occasionName,
  title,
  message,
  actionLabel,
  onAddItems,
}: {
  occasionName: string;
  title: string;
  message: string;
  actionLabel: string;
  onAddItems: () => void;
}) {
  const theme = useTheme();

  return (
    <ThemedView
      type="backgroundElement"
      style={[styles.card, styles.shadow, styles.emptyPickCard]}
    >
      <View style={styles.cardHeader}>
        <View
          style={[
            styles.emptyIcon,
            { backgroundColor: theme.backgroundSelected },
          ]}
        >
          <Ionicons
            name="shirt-outline"
            size={24}
            color={theme.textSecondary}
          />
        </View>
        <View style={styles.emptyTitle}>
          <ThemedText type="smallBold">Today’s Pick</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            For {occasionName}
          </ThemedText>
        </View>
      </View>
      <View style={styles.emptyContent}>
        <ThemedText type="smallBold">{title}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.emptyMessage}>
          {message}
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={onAddItems}
          style={({ pressed }) => [
            styles.primaryButton,
            styles.emptyAction,
            { backgroundColor: theme.primary },
            pressed && styles.pressed,
          ]}
        >
          <ThemedText type="smallBold" themeColor="primaryText">
            {actionLabel}
          </ThemedText>
        </Pressable>
      </View>
    </ThemedView>
  );
}

export default function OutfitRecommendations({
  closet,
  occasion,
  weather,
  loading,
  error,
  onAddItems,
  onRetry,
  onWear,
  onTryOn,
}: Props) {
  const theme = useTheme();
  const recommendations = useMemo(
    () => getTopRecommendations(closet, occasion, weather),
    [closet, occasion, weather],
  );
  const [pickedIndex, setPickedIndex] = useState(0);

  // Start from the best match whenever the results change.
  useEffect(() => {
    setPickedIndex(0);
  }, [recommendations]);

  if (loading) {
    // Mirrors the real card's layout so nothing jumps when the closet loads.
    return (
      <ThemedView
        type="backgroundElement"
        accessibilityLabel="Loading outfit recommendations"
        accessibilityState={{ busy: true }}
        style={[styles.card, styles.shadow]}
      >
        <View style={styles.cardHeader}>
          <Skeleton style={styles.skeletonScore} />
          <View style={styles.skeletonTitle}>
            <ThemedText type="smallBold">Today’s Pick</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              For {occasion.name}
            </ThemedText>
          </View>
        </View>
        <View style={styles.grid}>
          <Skeleton style={styles.skeletonTall} />
          <View style={styles.gridColumn}>
            <Skeleton style={styles.skeletonTile} />
            <Skeleton style={styles.skeletonTile} />
            <Skeleton style={styles.skeletonTile} />
          </View>
        </View>
        <View style={styles.chips}>
          <Skeleton style={styles.skeletonChip} />
          <Skeleton style={styles.skeletonChip} />
          <Skeleton style={styles.skeletonChip} />
        </View>
      </ThemedView>
    );
  }

  if (error) {
    return (
      <ThemedView type="backgroundElement" style={[styles.card, styles.shadow]}>
        <View style={styles.cardHeader}>
          <View
            style={[styles.ring, { borderColor: theme.backgroundSelected }]}
          >
            <Ionicons
              name="shirt-outline"
              size={20}
              color={theme.textSecondary}
            />
          </View>
          <View style={styles.skeletonTitle}>
            <ThemedText type="smallBold">Today’s Pick</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              For {occasion.name}
            </ThemedText>
          </View>
        </View>
        <ThemedText type="smallBold">
          Your outfits are taking a moment
        </ThemedText>
        <ThemedText themeColor="textSecondary">
          We couldn’t reach your closet. Check your connection and try again.
        </ThemedText>
        <Pressable
          accessibilityRole="button"
          onPress={onRetry}
          style={({ pressed }) => [
            styles.secondaryButton,
            { borderColor: theme.primary },
            pressed && styles.pressed,
          ]}
        >
          <ThemedText type="smallBold" themeColor="primary">
            Try again
          </ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  if (closet.length === 0) {
    return (
      <EmptyPickCard
        occasionName={occasion.name}
        title="Your closet is ready for its first piece"
        message="Add a few items and we’ll put together an outfit for you."
        actionLabel="Add clothing"
        onAddItems={onAddItems}
      />
    );
  }

  if (recommendations.length === 0) {
    return (
      <EmptyPickCard
        occasionName={occasion.name}
        title="No outfit match just yet"
        message="Add a few more pieces to your closet and we’ll find a look for this occasion."
        actionLabel="Add more clothes"
        onAddItems={onAddItems}
      />
    );
  }

  const safeIndex = Math.min(pickedIndex, recommendations.length - 1);
  const picked = recommendations[safeIndex];
  const others = recommendations
    .map((candidate, index) => ({ candidate, index }))
    .filter(({ index }) => index !== safeIndex);

  return (
    <View style={styles.recommendationList}>
      <PickCard
        key={getOutfitSignature(picked)}
        candidate={picked}
        index={safeIndex}
        occasionName={occasion.name}
        canShuffle={recommendations.length > 1}
        onShuffle={() =>
          setPickedIndex((safeIndex + 1) % recommendations.length)
        }
        onWear={onWear ? () => onWear(picked) : undefined}
        onTryOn={onTryOn ? () => onTryOn(picked) : undefined}
      />

      {others.length > 0 ? (
        <View style={styles.otherOptions}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            More options
          </ThemedText>
          {others.map(({ candidate, index }) => (
            <OptionRow
              key={getOutfitSignature(candidate)}
              candidate={candidate}
              index={index}
              onPress={() => setPickedIndex(index)}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  recommendationList: { gap: Spacing.three },
  card: {
    borderRadius: 28,
    padding: Spacing.three,
    gap: Spacing.three,
  },
  shadow: {
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  cardTitleRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  ring: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  grid: {
    flexDirection: "row",
    gap: 10,
    height: 252,
  },
  gridColumn: {
    flex: 1,
    gap: 10,
  },
  tile: {
    borderRadius: 20,
    padding: 12,
  },
  tileTall: {
    flex: 1,
    justifyContent: "space-between",
  },
  tileRow: {
    flex: 1,
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  tileCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  tileText: { flex: 1 },
  swatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
  },
  swatchLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: StyleSheet.hairlineWidth,
  },
  swatchSmall: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  chip: {
    height: 30,
    paddingHorizontal: 12,
    borderRadius: 15,
    justifyContent: "center",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  wearButton: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  tryOnButton: {
    height: 52,
    paddingHorizontal: 20,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  buttonText: { fontSize: 16 },
  otherOptions: { gap: Spacing.two },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: 20,
  },
  optionSwatches: {
    flexDirection: "row",
    gap: 4,
  },
  optionText: { flex: 1 },
  emptyPickCard: {
    minHeight: 260,
  },
  emptyTitle: {
    flex: 1,
  },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    paddingVertical: Spacing.two,
  },
  emptyAction: {
    alignSelf: "center",
  },
  emptyMessage: {
    textAlign: "center",
    maxWidth: 280,
  },
  skeletonScore: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  skeletonTitle: {
    flex: 1,
    gap: Spacing.one,
  },
  skeletonTall: {
    flex: 1,
    borderRadius: 20,
  },
  skeletonTile: {
    flex: 1,
    minHeight: 50,
    borderRadius: 20,
  },
  skeletonChip: {
    width: 76,
    height: 30,
    borderRadius: 15,
  },
  primaryButton: {
    alignSelf: "flex-start",
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 24,
  },
  secondaryButton: {
    alignSelf: "flex-start",
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderRadius: 24,
  },
  pressed: { opacity: 0.75 },
});
