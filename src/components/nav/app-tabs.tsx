import Ionicons from "@react-native-vector-icons/ionicons";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import { Globe, ImagePlus } from "lucide-react-native";
import { Pressable, StyleSheet, View, useColorScheme } from "react-native";

import { Colors } from "@/constants/theme";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedView } from "../ui/themed-view";

export default function AppTabs() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === "unspecified" ? "light" : scheme];
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  const handleFABPress = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleImagePress = () => {
    setIsMenuOpen(false);
    router.push("/modal");
  };

  const handleWebPress = () => {
    setIsMenuOpen(false);
    // TODO: Navigate to web URL import flow (e.g. router.push("/modal?mode=web"))
  };

  const insets = useSafeAreaInsets();

  return (
    <ThemedView style={styles.container}>
      {/* Main Navbar */}
      <NativeTabs
        backgroundColor={colors.background}
        iconColor={{ default: colors.textSecondary, selected: colors.primary }}
        indicatorColor={colors.backgroundCard}
        labelStyle={{ selected: { color: colors.text } }}
      >
        <NativeTabs.Trigger name="index">
          <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            src={
              <NativeTabs.Trigger.VectorIcon
                family={Ionicons}
                name="home-outline"
              />
            }
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="closet">
          <NativeTabs.Trigger.Label>Closet</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            src={require("@/assets/images/tabIcons/explore.png")}
            renderingMode="template"
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="occasions">
          <NativeTabs.Trigger.Label>Occasions</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            src={
              <NativeTabs.Trigger.VectorIcon
                family={Ionicons}
                name="calendar-outline"
              />
            }
          />
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="settings">
          <NativeTabs.Trigger.Label>Settings</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon
            src={
              <NativeTabs.Trigger.VectorIcon
                family={Ionicons}
                name="settings-outline"
              />
            }
          />
        </NativeTabs.Trigger>
      </NativeTabs>

      {/* Action Buttons */}
      <View
        pointerEvents="box-none"
        style={[styles.fabContainer, { bottom: insets.bottom + 20 }]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMenuOpen ? "Close add menu" : "Add clothing"}
          style={({ pressed: isPressed }) => [
            styles.fab,
            { backgroundColor: colors.primary },
            isPressed && styles.fabPressed,
          ]}
          onPress={handleFABPress}
        >
          <Ionicons
            name={isMenuOpen ? "close" : "add"}
            size={28}
            color={colors.primaryText}
          />
        </Pressable>

        {isMenuOpen && (
          <>
            {/* Action Button 1: Add from photo */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add clothing from a photo"
              style={({ pressed }) => [
                styles.fab,
                styles.actionFab,
                { backgroundColor: colors.backgroundCard },
                pressed && styles.fabPressed,
              ]}
              onPress={handleImagePress}
            >
              <ImagePlus size={24} color={colors.primary} strokeWidth={2.5} />
            </Pressable>

            {/* Action Button 2: Add from web (placeholder) */}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add clothing from the web"
              style={({ pressed }) => [
                styles.fab,
                styles.actionFab,
                { backgroundColor: colors.backgroundCard },
                pressed && styles.fabPressed,
              ]}
              onPress={handleWebPress}
            >
              <Globe size={24} color={colors.primary} strokeWidth={2.5} />
            </Pressable>
          </>
        )}
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: "relative",
  },
  fabContainer: {
    position: "absolute",
    left: "50%",
    transform: [{ translateX: -28 }],
    alignItems: "center",
    flexDirection: "column-reverse", // buttons stacked from bottom to top
    gap: 14,
  },
  fab: {
    width: 55,
    height: 55,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.95 }],
  },
  actionFab: {
    backgroundColor: "#334",
  },
});
