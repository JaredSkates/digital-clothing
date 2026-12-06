import { useAuth } from "@clerk/expo";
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

import ClosetItemCard from "@/components/closet/closet-item-card";
import ItemActionMenu from "@/components/closet/item-action-menu";
import FilterSheet from "@/components/ui/filter-sheet";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useClosetItems } from "@/hooks/use-closet-items";
import { useTheme } from "@/hooks/use-theme";
import { deleteClosetItem } from "@/services/api-closet";
import type { ClosetItemType } from "@/types";
import {
  ClosetFilters,
  EMPTY_FILTERS,
  applyFilters,
  countActiveFilters,
  distinctValues,
} from "@/utils/closet-filter";
import { confirmAction } from "@/utils/confirm";

export default function ClosetScreen() {
  const { getToken } = useAuth();
  const theme = useTheme();
  const router = useRouter();
  const { items, loading, error, reload } = useClosetItems();

  const [filters, setFilters] = useState<ClosetFilters>(EMPTY_FILTERS);
  const [filterOpen, setFilterOpen] = useState(false);
  const [menuItem, setMenuItem] = useState<ClosetItemType | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const visibleItems = useMemo(
    () => applyFilters(items, filters),
    [items, filters],
  );
  const activeCount = countActiveFilters(filters);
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

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <ThemedText type="subtitle">My Closet</ThemedText>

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
              { backgroundColor: theme.backgroundCard },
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
        </View>

        {!loading && !error && activeCount > 0 ? (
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
                  <ThemedText type="smallBold">Your closet is empty</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Tap + and then the image button to add items.
                  </ThemedText>
                </ThemedView>
              ) : (
                <ThemedView style={styles.empty}>
                  <ThemedText type="smallBold">
                    No items match these filters
                  </ThemedText>
                  <Pressable
                    onPress={() => setFilters(EMPTY_FILTERS)}
                    accessibilityRole="button"
                  >
                    <ThemedText type="smallBold" themeColor="text">
                      Clear filters
                    </ThemedText>
                  </Pressable>
                </ThemedView>
              )
            }
          />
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.two,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.two,
  },
  filterButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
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
