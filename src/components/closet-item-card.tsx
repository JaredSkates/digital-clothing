import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Spacing } from "@/constants/theme";
import { CATEGORY_LABELS } from "@/constants/clothing";
import { ClosetItem } from "@/types/clothing";
import { capitalize } from "@/utils/closet-item";

type ClosetItemCardProps = {
  item: ClosetItem;
  onPress: () => void;
  onLongPress: () => void;
};

export default function ClosetItemCard({
  item,
  onPress,
  onLongPress,
}: ClosetItemCardProps) {
  const subtitle = item.subcategory
    ? `${CATEGORY_LABELS[item.category]} · ${capitalize(item.subcategory)}`
    : CATEGORY_LABELS[item.category];

  return (
    // `cell` keeps every card exactly half the row, even a lone last card
    <View style={styles.cell}>
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        delayLongPress={350}
        accessibilityRole="button"
        accessibilityLabel={`${item.name}, ${subtitle}`}
        style={({ pressed }) => [pressed && styles.pressed]}
      >
        <ThemedView type="backgroundElement" style={styles.card}>
          <Image
            source={{ uri: item.imgUri }}
            style={styles.image}
            contentFit="cover"
            transition={150}
          />
          <ThemedView type="backgroundElement" style={styles.info}>
            <ThemedText type="smallBold" numberOfLines={1}>
              {item.name}
            </ThemedText>
            <ThemedText type="small" themeColor="textSecondary" numberOfLines={1}>
              {subtitle}
            </ThemedText>
          </ThemedView>
        </ThemedView>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    maxWidth: "50%",
    padding: Spacing.two,
  },
  card: {
    borderRadius: Spacing.three,
    overflow: "hidden",
  },
  image: {
    width: "100%",
    aspectRatio: 1,
  },
  info: {
    padding: Spacing.two,
    gap: Spacing.half,
  },
  pressed: {
    opacity: 0.8,
  },
});
