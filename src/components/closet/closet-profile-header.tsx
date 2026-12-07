import { Image, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export default function ClosetProfileHeader({
  name,
  subtitle,
  imageUrl,
}: {
  name: string;
  subtitle?: string;
  imageUrl?: string | null;
}) {
  const theme = useTheme();

  return (
    <View style={styles.row}>
      {imageUrl ? (
        <Image
          source={{ uri: imageUrl }}
          style={styles.avatar}
          accessibilityIgnoresInvertColors
        />
      ) : (
        <View style={[styles.avatar, { backgroundColor: theme.selection }]}>
          <ThemedText
            type="smallBold"
            themeColor="backgroundCard"
            style={styles.initial}
          >
            {name.charAt(0).toUpperCase()}
          </ThemedText>
        </View>
      )}
      <View style={styles.text}>
        <ThemedText
          accessibilityRole="header"
          numberOfLines={1}
          style={styles.name}
        >
          {name}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="small" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.three,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: { fontSize: 18, lineHeight: 22 },
  text: { flex: 1, gap: 2 },
  name: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
});
