import type { ReactNode } from "react";
import { Pressable, View, useWindowDimensions } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { useTheme } from "@/hooks/use-theme";
import type { OccasionProfile, ScoredOutfit } from "@/types";
import Ionicons from "@react-native-vector-icons/ionicons";
import { GarmentTile } from "./recommendation-garment-tile";
import { styles, GRID_GAP } from "./recommendation-styles";
import { TONE_COLORS, tintFor, toPercent, toneFromPercent } from "./recommendation-presentation";
import { WhyPanel } from "./recommendation-why-panel";

export type Slot = keyof ScoredOutfit["outfit"];

const CARD_TITLE = "Today’s Pick";

const GRID_HEIGHT_RATIO = 0.55;
const GRID_HEIGHT_MIN = 380;
const GRID_HEIGHT_MAX = 500;

// Outerwear and tops photograph roughly square; bottoms are tall and
// portrait. So the grid has one short row and one tall row instead of two
// equal rows, which would leave empty bands around the square photos.
const SHORT_ROW_SHARE = 0.42;

export function useGridLayout(): { shortRow: number; tallRow: number } {
  const { height } = useWindowDimensions();
  const total = Math.max(
    GRID_HEIGHT_MIN,
    Math.min(GRID_HEIGHT_MAX, height * GRID_HEIGHT_RATIO),
  );
  const shortRow = Math.round((total - GRID_GAP) * SHORT_ROW_SHARE);
  return { shortRow, tallRow: Math.round(total - GRID_GAP - shortRow) };
}

export function CardHeader({
  subtitle,
  leading,
  trailing,
}: {
  subtitle: string;
  leading?: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <View style={styles.cardHeader}>
      <View style={styles.cardTitleRow}>
        {leading}
        <View style={styles.headerText}>
          <ThemedText type="subtitle" style={styles.cardTitle}>
            {CARD_TITLE}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        </View>
      </View>
      {trailing}
    </View>
  );
}

function ScorePill({ percent }: { percent: number }) {
  const theme = useTheme();
  const color = TONE_COLORS[toneFromPercent(percent)];

  return (
    <View
      style={[
        styles.scoreBadge,
        { backgroundColor: tintFor(color, theme.backgroundForeground, "24") },
      ]}
    >
      <ThemedText type="smallBold" style={[styles.scoreBadgeText, { color }]}>
        {percent}% match
      </ThemedText>
    </View>
  );
}

function ActionButton({
  label,
  icon,
  variant,
  fill,
  onPress,
}: {
  label: string;
  icon?: "sparkles-outline";
  variant: "primary" | "secondary";
  fill: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const isPrimary = variant === "primary";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        fill ? styles.actionButtonFill : styles.actionButtonCompact,
        {
          backgroundColor: isPrimary
            ? theme.primary
            : theme.backgroundForeground,
        },
        pressed && styles.pressed,
      ]}
    >
      {icon ? <Ionicons name={icon} size={19} color={theme.text} /> : null}
      <ThemedText
        type="smallBold"
        themeColor={isPrimary ? "primaryText" : "text"}
        style={styles.buttonText}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

// --------------------------------------------------
export function PickCard({
  candidate,
  index,
  occasion,
  whyExpanded,
  onToggleWhy,
  onWear,
  onTryOn,
  onEditSlot,
}: {
  candidate: ScoredOutfit;
  index: number;
  occasion: OccasionProfile;
  whyExpanded: boolean;
  onToggleWhy: () => void;
  onWear?: () => void;
  onTryOn?: () => void;
  onEditSlot?: (slot: Slot) => void;
}) {
  const { outfit } = candidate;
  const { shortRow, tallRow } = useGridLayout();
  const hasOnePiece = Boolean(outfit.onePiece);
  // One-pieces (dresses, jumpsuits) are tall, so they get the tall first row.
  const firstRowHeight = hasOnePiece ? tallRow : shortRow;
  const secondRowHeight = hasOnePiece ? shortRow : tallRow;

  const renderTile = (slot: Slot, compact = false) => (
    <GarmentTile
      key={slot}
      slot={slot}
      item={outfit[slot]}
      compact={compact}
      onPress={() => onEditSlot?.(slot)}
    />
  );

  const rankLabel = index === 0 ? "Best match" : `Option ${index + 1}`;

  return (
    <ThemedView type="backgroundCard" style={[styles.card, styles.shadow]}>
      <CardHeader
        subtitle={`${rankLabel} for ${occasion.name}`}
        trailing={<ScorePill percent={toPercent(candidate.score)} />}
      />

      <View style={styles.grid}>
        <View style={[styles.gridRow, { height: firstRowHeight }]}>
          {renderTile("outerwear")}
          {renderTile(hasOnePiece ? "onePiece" : "top")}
        </View>
        <View style={[styles.gridRow, { height: secondRowHeight }]}>
          {hasOnePiece ? (
            <>
              {renderTile("footwear")}
              {renderTile("accessory")}
            </>
          ) : (
            <>
              {renderTile("bottom")}
              <View style={styles.gridStack}>
                {renderTile("footwear", true)}
                {renderTile("accessory", true)}
              </View>
            </>
          )}
        </View>
      </View>

      <WhyPanel
        candidate={candidate}
        occasion={occasion}
        expanded={whyExpanded}
        onToggle={onToggleWhy}
      />

      {onWear || onTryOn ? (
        <View style={styles.actions}>
          {onWear ? (
            <ActionButton
              label="Wear"
              variant="primary"
              fill
              onPress={onWear}
            />
          ) : null}
          {onTryOn ? (
            <ActionButton
              label="Try On"
              icon="sparkles-outline"
              variant="secondary"
              fill={!onWear}
              onPress={onTryOn}
            />
          ) : null}
        </View>
      ) : null}
    </ThemedView>
  );
}

// --------------------------------------------------
export function EmptyPickCard({
  occasionName,
  title,
  message,
}: {
  occasionName: string;
  title: string;
  message: string;
}) {
  return (
    <ThemedView
      type="backgroundCard"
      style={[styles.card, styles.shadow, styles.emptyPickCard]}
    >
      <CardHeader subtitle={`For ${occasionName}`} />

      <View style={styles.emptyContent}>
        <ThemedText type="smallBold">{title}</ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.emptyMessage}>
          {message}
        </ThemedText>
      </View>
    </ThemedView>
  );
}

// --------------------------------------------------
