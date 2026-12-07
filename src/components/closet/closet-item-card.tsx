import { Image } from "expo-image";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { Spacing } from "@/constants/theme";
import type { ClosetItemType } from "@/types";
import { capitalize } from "@/utils/closet-item";

type ClosetItemCardProps = {
  item: ClosetItemType;
  onPress: () => void;
  onLongPress: () => void;
};

export default function ClosetItemCard({
  item,
  onPress,
  onLongPress,
}: ClosetItemCardProps) {
  const category = capitalize(item.category.replace(/([A-Z])/g, " $1"));
  const subtitle = item.subCategory
    ? `${category} · ${capitalize(item.subCategory)}`
    : category;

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
        <ThemedView type="backgroundCard" style={styles.card}>
          <Image
            source={{ uri: item.imgUri }}
            style={styles.image}
            contentFit="cover"
            transition={150}
          />
          <ThemedView type="backgroundCard" style={styles.info}>
            <ThemedText type="smallBold" numberOfLines={1}>
              {item.name}
            </ThemedText>
            <ThemedText
              type="small"
              themeColor="textSecondary"
              numberOfLines={1}
            >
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
