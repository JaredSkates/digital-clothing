import Ionicons from "@react-native-vector-icons/ionicons";
import { Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type DetailRowProps = {
  label: string;
  value: string | null; // null shows "Add" so empty fields are obvious
  swatch?: string | null; // hex color shown before the value
  onPress: () => void;
};

export default function DetailRow({
  label,
  value,
  swatch,
  onPress,
}: DetailRowProps) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value ?? "not set"}. Tap to edit`}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>

      <View style={styles.valueWrap}>
        {swatch ? (
          <View style={[styles.swatch, { backgroundColor: swatch }]} />
        ) : null}
        <ThemedText
          type="small"
          numberOfLines={1}
          themeColor={value ? "text" : "textSecondary"}
          style={styles.value}
        >
          {value ?? "Add"}
        </ThemedText>
        <Ionicons
          name="chevron-forward"
          size={16}
          color={theme.textSecondary}
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  valueWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    flexShrink: 1,
  },
  value: {
    textAlign: "right",
    flexShrink: 1,
  },
  swatch: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.25)",
  },
  pressed: {
    opacity: 0.6,
  },
});
