import { SignOutButton } from "@/components/auth/sign-out-button";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { Spacing } from "@/constants/theme";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SettingsScreen() {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <View style={styles.content}>
          <ThemedText style={styles.title}>Settings</ThemedText>
          <ThemedView type="backgroundCard" style={styles.card}>
            <ThemedText type="smallBold">Account</ThemedText>
            <ThemedText themeColor="textSecondary">
              Sign out of your account.
            </ThemedText>
            <SignOutButton />
          </ThemedView>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  content: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  card: {
    padding: Spacing.three,
    borderRadius: 20,
    gap: Spacing.two,
  },
});
