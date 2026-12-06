import { Pressable, ScrollView, StyleSheet } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export type CategoryOption = { value: string; label: string };

export default function CategoryChips({
  options,
  selected,
  onSelect,
}: {
  options: CategoryOption[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  const theme = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.scroll}
      contentContainerStyle={styles.content}
    >
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            onPress={() => onSelect(option.value)}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: isSelected
                  ? theme.selection
                  : theme.backgroundForeground,
              },
              pressed && styles.pressed,
            ]}
          >
            <ThemedText
              type="smallBold"
              themeColor={isSelected ? "backgroundCard" : "text"}
            >
              {option.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { gap: Spacing.two, alignItems: "center" },
  chip: {
    height: 40,
    paddingHorizontal: Spacing.three,
    borderRadius: 10,
    justifyContent: "center",
  },
  pressed: { opacity: 0.7 },
});
