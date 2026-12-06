import { useAuth, useUser } from "@clerk/expo";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import CategoryChips from "@/components/closet/category-chips";
import ClosetItemCard from "@/components/closet/closet-item-card";
import ClosetProfileHeader from "@/components/closet/closet-profile-header";
import ClosetTabs from "@/components/closet/closet-tabs";
import ItemActionMenu from "@/components/closet/item-action-menu";
import WeatherCard from "@/components/outfits/weather-card";
import FilterSheet from "@/components/ui/filter-sheet";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useClosetItems } from "@/hooks/use-closet-items";
import { useTheme } from "@/hooks/use-theme";
import { useCurrentWeather } from "@/providers/weather-provider";
import { deleteClosetItem } from "@/services/api-closet";
import type { ClosetItemType } from "@/types";
import type { WeatherReport } from "@/types/weather";
import {
  ClosetFilters,
  EMPTY_FILTERS,
  applyFilters,
  countActiveFilters,
  distinctValues,
} from "@/utils/closet-filter";
import { confirmAction } from "@/utils/confirm";

type ClosetTab = "closet" | "outfits" | "collections";

const TABS: { value: ClosetTab; label: string }[] = [
  { value: "closet", label: "Closet" },
  { value: "outfits", label: "Outfits" },
  { value: "collections", label: "Collections" },
];

const ALL = "all";

// Which field the category chips (Tops, Bottoms, ...) group by.
// Change this one line if your items use a different field.
const categoryOf = (item: ClosetItemType): string => item.category;

function categoryLabel(value: string) {
  return value
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function ClosetScreen() {
  const { getToken } = useAuth();
  const { user } = useUser();
  const theme = useTheme();
  const router = useRouter();
  const { items, loading, error, reload } = useClosetItems();
  const {
    weather,
    locationName,
    loading: weatherLoading,
    error: weatherError,
  } = useCurrentWeather();

  const [tab, setTab] = useState<ClosetTab>("closet");
  const [category, setCategory] = useState(ALL);
  const [filters, setFilters] = useState<ClosetFilters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [menuItem, setMenuItem] = useState<ClosetItemType | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const categories = useMemo(
    () => distinctValues(items.map(categoryOf)) as string[],
    [items],
  );
  const categoryOptions = useMemo(
    () => [
      { value: ALL, label: "All" },
      ...categories.map((value) => ({
        value,
        label: categoryLabel(value),
      })),
    ],
    [categories],
  );
  // A deleted item can remove the last one in a category; fall back to All.
  const activeCategory = categories.includes(category) ? category : ALL;

  const visibleItems = useMemo(() => {
    const filtered = applyFilters(items, filters);
    return activeCategory === ALL
      ? filtered
      : filtered.filter((item) => categoryOf(item) === activeCategory);
  }, [items, filters, activeCategory]);
  const activeCount = countActiveFilters(filters);
  const isNarrowed = activeCount > 0 || activeCategory !== ALL;
  const colors = useMemo(
    () => distinctValues(items.map((item) => item.colorHex)),
    [items],
  );
  const sizes = useMemo(
    () => distinctValues(items.map((item) => item.size)),
    [items],
  );

  const openMenu = (item: ClosetItemType) => {
    setMenuItem(item);
    setMenuOpen(true);
  };

  const removeItem = async (item: ClosetItemType) => {
    try {
      await deleteClosetItem(item.id, getToken);
      await reload();
    } catch (e) {
      Alert.alert(
        "Couldn't delete item",
        e instanceof Error
          ? e.message
          : "Something went wrong. Please try again.",
      );
    }
  };

  const handleDelete = (item: ClosetItemType) => {
    setMenuOpen(false);
    confirmAction({
      title: "Delete item?",
      message: `"${item.name}" will be removed from your closet.`,
      confirmText: "Delete",
      onConfirm: () => {
        void removeItem(item);
      },
    });
  };

  const clearAll = () => {
    setFilters(EMPTY_FILTERS);
    setCategory(ALL);
  };

  const weatherReport: WeatherReport | null = weather
    ? { ...weather, locationName }
    : null;

  const name = user?.firstName || user?.username || "My Closet";
  const subtitle = loading
    ? undefined
    : `${items.length} ${items.length === 1 ? "item" : "items"}`;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ClosetProfileHeader
          name={name}
          subtitle={subtitle}
          imageUrl={user?.imageUrl}
        />
        <View style={styles.weatherSafeArea}>
          <WeatherCard weather={weatherReport} loading={weatherLoading} />
          {weatherError ? (
            <ThemedText type="small" themeColor="textSecondary">
              Weather unavailable: {weatherError}
            </ThemedText>
          ) : null}
        </View>

        <ClosetTabs tabs={TABS} value={tab} onChange={setTab} />

        {tab !== "closet" ? (
          <ThemedView style={styles.empty}>
            <ThemedText type="smallBold">
              {tab === "outfits" ? "Outfits" : "Collections"} are coming soon
            </ThemedText>
          </ThemedView>
        ) : (
          <>
            <View style={styles.filterRow}>
              <Pressable
                onPress={() => setFilterOpen(true)}
                accessibilityRole="button"
                accessibilityLabel={
                  activeCount > 0
                    ? `Filter closet, ${activeCount} active`
                    : "Filter closet"
                }
                style={({ pressed }) => [
                  styles.filterButton,
                  { backgroundColor: theme.backgroundForeground },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={activeCount > 0 ? "options" : "options-outline"}
                  size={22}
                  color={theme.text}
                />
                {activeCount > 0 ? (
                  <View
                    style={[styles.badge, { backgroundColor: theme.selection }]}
                  >
                    <ThemedText
                      type="small"
                      themeColor="backgroundCard"
                      style={styles.badgeText}
                    >
                      {activeCount}
                    </ThemedText>
                  </View>
                ) : null}
              </Pressable>

              <CategoryChips
                options={categoryOptions}
                selected={activeCategory}
                onSelect={setCategory}
              />
            </View>

            {!loading && !error && isNarrowed ? (
              <ThemedText
                type="small"
                themeColor="textSecondary"
                style={styles.summary}
              >
                Showing {visibleItems.length} of {items.length}
              </ThemedText>
            ) : null}

            {loading ? (
              <ActivityIndicator
                style={styles.message}
                color={theme.textSecondary}
              />
            ) : error ? (
              <ThemedText themeColor="textSecondary" style={styles.message}>
                {error}
              </ThemedText>
            ) : (
              <FlatList
                data={visibleItems}
                keyExtractor={(item) => item.id}
                numColumns={2}
                renderItem={({ item }) => (
                  <ClosetItemCard
                    item={item}
                    onPress={() =>
                      router.push({
                        pathname: "/item/[id]",
                        params: { id: item.id },
                      })
                    }
                    onLongPress={() => openMenu(item)}
                  />
                )}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                  items.length === 0 ? (
                    <ThemedView style={styles.empty}>
                      <ThemedText type="smallBold">
                        Your closet is empty
                      </ThemedText>
                      <ThemedText type="small" themeColor="textSecondary">
                        Tap + and then the image button to add items.
                      </ThemedText>
                    </ThemedView>
                  ) : (
                    <ThemedView style={styles.empty}>
                      <ThemedText type="smallBold">
                        No items match these filters
                      </ThemedText>
                      <Pressable onPress={clearAll} accessibilityRole="button">
                        <ThemedText type="smallBold" themeColor="text">
                          Clear filters
                        </ThemedText>
                      </Pressable>
                    </ThemedView>
                  )
                }
              />
            )}
          </>
        )}
      </SafeAreaView>

      <FilterSheet
        visible={filterOpen}
        filters={filters}
        onChange={setFilters}
        onClose={() => setFilterOpen(false)}
        colors={colors}
        sizes={sizes}
        matchCount={visibleItems.length}
        totalCount={items.length}
      />

      <ItemActionMenu
        item={menuItem}
        visible={menuOpen}
        onClose={() => setMenuOpen(false)}
        onDelete={handleDelete}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },
  safeArea: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.two,
  },
  weatherSafeArea: {
    paddingHorizontal: 15,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.three,
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: Spacing.half,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    fontSize: 12,
    lineHeight: 16,
  },
  summary: {
    paddingHorizontal: Spacing.two,
    paddingBottom: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
  list: {
    // extra room at the bottom so the last row isn't hidden behind the tab bar / + button
    paddingBottom: BottomTabInset + Spacing.six + Spacing.three,
  },
  message: {
    marginTop: Spacing.six,
    textAlign: "center",
  },
  empty: {
    marginTop: Spacing.six,
    alignItems: "center",
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
});
