import { Image } from "expo-image";
import { Pressable, View } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { useTheme } from "@/hooks/use-theme";
import type { ClosetItemType } from "@/types";
import Ionicons from "@react-native-vector-icons/ionicons";
import { tintFor } from "./recommendation-presentation";
import { styles } from "./recommendation-styles";
import type { Slot } from "./recommendation-card";

const SLOT_LABELS: Record<Slot, string> = {
  outerwear: "Outerwear",
  onePiece: "One-piece",
  top: "Top",
  bottom: "Bottom",
  footwear: "Footwear",
  accessory: "Accessories",
};

export function GarmentTile({
  slot,
  item,
  compact = false,
  onPress,
}: {
  slot: Slot;
  item?: ClosetItemType | null;
  compact?: boolean;
  onPress?: () => void;
}) {
  const theme = useTheme();
  const background = item
    ? tintFor(item.colorHex, theme.background)
    : theme.background;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={
        item
          ? `Edit ${SLOT_LABELS[slot]}: ${item.name}`
          : `Add ${SLOT_LABELS[slot]}`
      }
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        compact && styles.tileCompact,
        { backgroundColor: background },
        pressed && styles.pressed,
      ]}
    >
      <ThemedText
        type={compact ? "small" : "smallBold"}
        themeColor="textSecondary"
        numberOfLines={1}
      >
        {SLOT_LABELS[slot]}
      </ThemedText>

      <View style={styles.tileCenter}>
        {item ? (
          <Image
            source={{ uri: item.imgUri }}
            style={styles.tileImage}
            contentFit="contain"
            transition={150}
          />
        ) : (
          <View style={styles.emptySlot}>
            <Ionicons
              name="add-circle-outline"
              size={compact ? 22 : 26}
              color={theme.textSecondary}
            />
          </View>
        )}
      </View>
    </Pressable>
  );
}

// --------------------------------------------------
