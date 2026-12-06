import * as Location from "expo-location";
import { useFocusEffect } from "expo-router";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import RecentlyAdded from "@/components/closet/recently-added";
import OutfitRecommendations, {
  Slot,
} from "@/components/outfits/outfit-recommendations";
import WeatherCard from "@/components/outfits/weather-card";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { BottomTabInset, Spacing } from "@/constants/theme";
import { useClosetItems } from "@/hooks/use-closet-items";
import { useOccasionProfiles } from "@/hooks/use-occasion-profiles";
import { useTheme } from "@/hooks/use-theme";
import { useWeather } from "@/hooks/use-weather";
import type { WeatherReport } from "@/types/weather";
import Ionicons from "@react-native-vector-icons/ionicons";

const OCCASION_CARD_WIDTH = 92;
const OCCASION_CARD_GAP = 10;

export type IconNameFromProps = ComponentProps<typeof Ionicons>["name"];

// Picks an icon from the occasion name so new presets work without changes.
function getOccasionIcon(name: string): IconNameFromProps {
  const key = name.toLowerCase();
  if (/(work|office|business|interview)/.test(key)) return "briefcase-outline";
  if (/(casual|everyday|weekend)/.test(key)) return "shirt-outline";
  if (/(date|dinner|romantic)/.test(key)) return "heart-outline";
  if (/(formal|wedding|party|event|gala)/.test(key)) return "sparkles-outline";
  if (/(workout|gym|active|sport|run)/.test(key)) return "barbell-outline";
  if (/(travel|trip|flight)/.test(key)) return "airplane-outline";
  return "calendar-outline";
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function setEditSlot(slot: Slot) {
  return null;
}

// Fades and lifts its content in when it mounts. Remount it (with a new key)
// to replay. It skips the motion when Reduce Motion is on.
function FadeSlideIn({ children }: { children: ReactNode }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelled = false;

    AccessibilityInfo.isReduceMotionEnabled().then((reduceMotion) => {
      if (cancelled) return;
      if (reduceMotion) {
        progress.setValue(1);
        return;
      }
      Animated.timing(progress, {
        toValue: 1,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });

    return () => {
      cancelled = true;
    };
  }, [progress]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [14, 0],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [coords, setCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [locationName, setLocationName] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOccasionId, setSelectedOccasionId] = useState("everyday");
  const { items, loading, error, reload } = useClosetItems();
  const { profiles: occasionProfiles, reload: reloadOccasionProfiles } =
    useOccasionProfiles();
  const selectedOccasion =
    occasionProfiles.find((profile) => profile.id === selectedOccasionId) ??
    occasionProfiles[0] ??
    null;
  const {
    weather,
    loading: weatherLoading,
    error: weatherError,
  } = useWeather(coords?.latitude, coords?.longitude);

  useFocusEffect(
    useCallback(() => {
      void reload();
      void reloadOccasionProfiles();
    }, [reload, reloadOccasionProfiles]),
  );

  useEffect(() => {
    async function getLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const { coords: locationCoords } = await Location.getCurrentPositionAsync(
        {},
      );
      const [place] = await Location.reverseGeocodeAsync(locationCoords);

      setCoords(locationCoords);
      setLocationName([place?.city, place?.region].filter(Boolean).join(", "));
    }

    void getLocation();
  }, []);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await reload();
    } finally {
      setRefreshing(false);
    }
  }, [reload]);

  const weatherReport: WeatherReport | null = weather
    ? { ...weather, locationName }
    : null;

  const today = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  const closetSummary =
    loading || error
      ? null
      : items.length === 0
        ? "Your closet is empty"
        : `${items.length} ${items.length === 1 ? "piece" : "pieces"} in your closet`;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.content,
            // Room for the floating tab bar and the add button, so the last
            // card can scroll fully clear of both.
            { paddingBottom: insets.bottom + BottomTabInset + 88 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void handleRefresh()}
              tintColor={theme.textSecondary}
            />
          }
        >
          <View style={styles.header}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              {today}
            </ThemedText>
            <ThemedText
              adjustsFontSizeToFit
              minimumFontScale={0.85}
              numberOfLines={1}
              style={styles.greeting}
            >
              {getGreeting()}
            </ThemedText>
          </View>

          <WeatherCard weather={weatherReport} loading={weatherLoading} />
          {weatherError ? (
            <ThemedText type="small" themeColor="textSecondary">
              We couldn’t load the forecast. Your outfit suggestions will still
              work without it.
            </ThemedText>
          ) : null}

          <View>
            <ThemedText style={styles.sectionTitle}>Occasion</ThemedText>
            <ScrollView
              horizontal
              decelerationRate="fast"
              disableIntervalMomentum
              snapToAlignment="start"
              snapToInterval={OCCASION_CARD_WIDTH + OCCASION_CARD_GAP}
              showsHorizontalScrollIndicator={false}
              style={styles.occasionScroll}
              contentContainerStyle={styles.occasionList}
            >
              {occasionProfiles.map((occasion) => {
                const isSelected = selectedOccasion?.id === occasion.id;

                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={occasion.name}
                    accessibilityState={{ selected: isSelected }}
                    key={occasion.id}
                    onPress={() => setSelectedOccasionId(occasion.id)}
                    style={({ pressed }) => [
                      styles.occasionCard,
                      isSelected ? styles.occasionCardSelected : styles.shadow,
                      {
                        backgroundColor: isSelected
                          ? theme.selection
                          : theme.backgroundCard,
                      },
                      pressed && styles.occasionPressed,
                    ]}
                  >
                    <View
                      style={[
                        styles.occasionIcon,
                        {
                          backgroundColor: isSelected
                            ? "rgba(128,128,128,0.3)"
                            : theme.backgroundForeground,
                        },
                      ]}
                    >
                      <Ionicons
                        name={getOccasionIcon(occasion.name)}
                        size={18}
                        color={isSelected ? theme.backgroundCard : theme.text}
                      />
                    </View>
                    <ThemedText
                      type="smallBold"
                      themeColor={isSelected ? "backgroundCard" : "text"}
                    >
                      {occasion.name}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          {selectedOccasion ? (
            <FadeSlideIn key={selectedOccasion.id}>
              <OutfitRecommendations
                closet={items}
                onEditSlot={(slot) => {
                  setEditSlot(slot);
                }}
                occasion={selectedOccasion}
                weather={weather ?? undefined}
                loading={loading}
                error={error}
                onRetry={() => void reload()}
              />
            </FadeSlideIn>
          ) : (
            <ThemedView style={styles.selectionPrompt}>
              <ThemedText type="smallBold">Choose an occasion</ThemedText>
              <ThemedText themeColor="textSecondary">
                Your recommendations will appear here after you select one.
              </ThemedText>
            </ThemedView>
          )}

          <RecentlyAdded items={items} loading={loading} error={error} />
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
    alignSelf: "stretch",
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.four,
  },
  header: {
    paddingTop: Spacing.three,
  },
  greeting: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  // Lets the card row run edge to edge so the next card peeks in.
  occasionScroll: {
    marginHorizontal: -Spacing.four,
    flexGrow: 0,
  },
  occasionList: {
    gap: OCCASION_CARD_GAP,
    paddingHorizontal: Spacing.four,
    paddingVertical: 20,
  },
  occasionCard: {
    width: OCCASION_CARD_WIDTH,
    height: 80,
    padding: 12,
    borderRadius: 22,
    justifyContent: "space-between",
  },
  occasionCardSelected: {
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  occasionPressed: { transform: [{ scale: 0.97 }] },
  occasionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  shadow: {
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  selectionPrompt: {
    padding: Spacing.three,
    borderRadius: 20,
    gap: Spacing.one,
  },
  pressed: { opacity: 0.7 },
});
