import { Pressable, View } from "react-native";

import { Skeleton } from "@/components/ui/skeleton";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { useTheme } from "@/hooks/use-theme";
import type { OccasionProfile } from "@/types";
import Ionicons from "@react-native-vector-icons/ionicons";
import { CardHeader, useGridLayout } from "./recommendation-card";
import { styles } from "./recommendation-styles";

export function RecommendationLoadingCard({
  occasion,
}: {
  occasion: OccasionProfile;
}) {
  const { shortRow, tallRow } = useGridLayout();

  return (
    <ThemedView
      type="backgroundCard"
      accessibilityLabel="Loading outfit recommendations"
      accessibilityState={{ busy: true }}
      style={[styles.card, styles.shadow]}
    >
      <CardHeader
        subtitle={`For ${occasion.name}`}
        trailing={<Skeleton style={styles.skeletonScore} />}
      />

      <View style={styles.grid}>
        <View style={[styles.gridRow, { height: shortRow }]}>
          <Skeleton style={styles.skeletonTile} />
          <Skeleton style={styles.skeletonTile} />
        </View>
        <View style={[styles.gridRow, { height: tallRow }]}>
          <Skeleton style={styles.skeletonTile} />
          <View style={styles.gridStack}>
            <Skeleton style={styles.skeletonTile} />
            <Skeleton style={styles.skeletonTile} />
          </View>
        </View>
      </View>

      <Skeleton style={styles.skeletonWhy} />
    </ThemedView>
  );
}

export function RecommendationErrorCard({
  occasion,
  onRetry,
}: {
  occasion: OccasionProfile;
  onRetry: () => void;
}) {
  const theme = useTheme();

  return (
    <ThemedView type="backgroundCard" style={[styles.card, styles.shadow]}>
      <CardHeader
        subtitle={`For ${occasion.name}`}
        leading={
          <View
            style={[styles.ring, { borderColor: theme.backgroundForeground }]}
          >
            <Ionicons
              name="shirt-outline"
              size={20}
              color={theme.textSecondary}
            />
          </View>
        }
      />

      <ThemedText type="smallBold">Your outfits are taking a moment</ThemedText>
      <ThemedText themeColor="textSecondary">
        We couldn’t reach your closet. Check your connection and try again.
      </ThemedText>

      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={({ pressed }) => [
          styles.secondaryButton,
          { borderColor: theme.border },
          pressed && styles.pressed,
        ]}
      >
        <ThemedText type="smallBold" themeColor="text">
          Try again
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

