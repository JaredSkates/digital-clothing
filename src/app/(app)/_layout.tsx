import { Stack } from "expo-router";

import { WeatherProvider } from "@/providers/weather-provider";

export default function AppLayout() {
  return (
    <WeatherProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="modal" options={{ presentation: "modal" }} />
        <Stack.Screen name="item/[id]" />
      </Stack>
    </WeatherProvider>
  );
}
