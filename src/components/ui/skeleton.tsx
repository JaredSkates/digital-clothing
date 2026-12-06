import { useTheme } from "@/hooks/use-theme";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

type SkeletonProps = {
  style?: StyleProp<ViewStyle>;
  color?: string;
};

export function Skeleton({ style, color }: SkeletonProps) {
  const theme = useTheme();

  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no"
      style={[
        styles.base,
        { backgroundColor: color ?? theme.backgroundForeground },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 8,
  },
});
