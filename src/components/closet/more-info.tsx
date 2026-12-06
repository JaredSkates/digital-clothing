import Ionicons from "@react-native-vector-icons/ionicons";
import { ReactNode, useState } from "react";
import { Pressable, StyleSheet } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

type MoreInfoProps = {
  children: ReactNode;
  onToggle?: (open: boolean) => void;
};

// Collapsible "More info" section. Opening it makes the page taller, so the
// parent can scroll it into view through onToggle.
export default function MoreInfo({ children, onToggle }: MoreInfoProps) {
  const [open, setOpen] = useState(false);
  const theme = useTheme();

  const handlePress = () => {
    const next = !open;
    setOpen(next);
    onToggle?.(next);
  };

  return (
    <ThemedView type="backgroundCard" style={styles.card}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={({ pressed }) => [styles.header, pressed && styles.pressed]}
      >
        <ThemedText type="smallBold">More info</ThemedText>
        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={18}
          color={theme.text}
        />
      </Pressable>

      {open && (
        <Animated.View entering={FadeIn.duration(200)} style={styles.body}>
          {children}
        </Animated.View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.two,
  },
  body: {
    paddingBottom: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
});
