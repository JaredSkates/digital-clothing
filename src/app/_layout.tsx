import { ClerkProvider, useAuth } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import { Stack } from "expo-router";
import { ActivityIndicator, StyleSheet } from "react-native";

import { ThemedView } from "@/components/ui/themed-view";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  throw new Error(
    "Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Add it to .env and restart Expo.",
  );
}

/**
 * Expo Router mounts only the group that
 * matches the auth state and redirects automatically when it changes. No
 * manual redirects, and no dependency on a root `index` route.
 */
function RootStack() {
  const { isLoaded, isSignedIn } = useAuth();

  // Never decide from an unknown state: wait for Clerk to restore the session.
  if (!isLoaded) {
    return (
      <ThemedView style={styles.loading}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!isSignedIn}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;

if (!publishableKey) {
  throw new Error("Add your Clerk Publishable Key to the .env file");
}

// Inner component rendered UNDER ClerkProvider so useAuth() has a provider.
// Declares the protected route groups. In Expo SDK 57 `Stack.Protected` has no
// `redirectTo` (SDK 58+), so `index` stays the always-available anchor and a
// failed guard falls back to it.
function AuthGate() {
  const { isSignedIn } = useAuth();
  // Clerk's useAuth types isSignedIn as `boolean | undefined` (undefined while
  // auth state resolves), but Stack.Protected's `guard` requires a strict
  // boolean, so coerce. While undefined (loading) the user is treated as
  // signed out, which keeps (auth) reachable and (app) guarded.
  const signedIn = isSignedIn === true;
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={publishableKey!} tokenCache={tokenCache}>
      {/* Keep your existing theme provider / fonts wrapper around RootStack here. */}
      <RootStack />
    </ClerkProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
