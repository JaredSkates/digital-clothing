import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { FlatList, Modal, Pressable, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { useTheme } from "@/hooks/use-theme";
import type { ClosetItemType } from "@/types";
import Ionicons from "@react-native-vector-icons/ionicons";
import type { Slot } from "./recommendation-card";
import { tintFor } from "./recommendation-presentation";

const SLOT_TITLES: Record<Slot, string> = {
  outerwear: "Outerwear",
  onePiece: "One-pieces",
  top: "Tops",
  bottom: "Bottoms",
  footwear: "Footwear",
  accessory: "Accessories",
};

export function ClosetPickerModal({
  visible,
  slot,
  items,
  selectedId,
  onSelect,
  onClose,
}: {
  visible: boolean;
  slot: Slot | null;
  items: ClosetItemType[];
  selectedId?: string;
  onSelect: (item: ClosetItemType) => void;
  onClose: () => void;
}) {
  const theme = useTheme();
  const router = useRouter();

  if (!slot) return null;

  const matchingItems = items.filter((item) => item.category === slot);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={styles.sheetWrapper}
          onPress={(e) => e.stopPropagation()}
        >
          <ThemedView type="backgroundCard" style={styles.sheet}>
            <View style={styles.header}>
              <ThemedText type="subtitle">
                Choose {SLOT_TITLES[slot]}
              </ThemedText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close picker"
                onPress={onClose}
                hitSlop={10}
              >
                <Ionicons name="close" size={22} color={theme.textSecondary} />
              </Pressable>
            </View>

            {matchingItems.length === 0 ? (
              <View style={styles.emptyState}>
                <ThemedText themeColor="textSecondary">
                  No {SLOT_TITLES[slot].toLowerCase()} in your closet yet.
                </ThemedText>
                <Pressable
                  onPress={() => {
                    onClose();
                    router.push({
                      pathname: "/(app)/modal",
                      params: { category: slot },
                    });
                  }}
                  style={[styles.addButton, { backgroundColor: theme.primary }]}
                >
                  <ThemedText type="smallBold" themeColor="primaryText">
                    + Add {SLOT_TITLES[slot]}
                  </ThemedText>
                </Pressable>
              </View>
            ) : (
              <FlatList
                data={matchingItems}
                numColumns={2}
                keyExtractor={(item) => item.id}
                columnWrapperStyle={styles.row}
                contentContainerStyle={styles.listContent}
                renderItem={({ item }) => {
                  const isSelected = item.id === selectedId;
                  return (
                    <Pressable
                      onPress={() => {
                        onSelect(item);
                        onClose();
                      }}
                      style={[
                        styles.gridItem,
                        {
                          backgroundColor: tintFor(
                            item.colorHex,
                            theme.background,
                          ),
                          borderColor: isSelected
                            ? theme.primary
                            : "transparent",
                        },
                      ]}
                    >
                      <Image
                        source={{ uri: item.imgUri }}
                        style={styles.image}
                        contentFit="contain"
                      />
                      <ThemedText type="smallBold" numberOfLines={1}>
                        {item.name}
                      </ThemedText>
                    </Pressable>
                  );
                }}
              />
            )}
          </ThemedView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheetWrapper: {
    maxHeight: "75%",
  },
  sheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  listContent: {
    gap: 10,
  },
  row: {
    gap: 10,
  },
  gridItem: {
    flex: 1,
    borderRadius: 14,
    padding: 10,
    borderWidth: 2,
    alignItems: "center",
    gap: 6,
  },
  image: {
    width: "100%",
    height: 110,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 14,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
});
