import Ionicons from "@react-native-vector-icons/ionicons";
import { Modal, Pressable, StyleSheet } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { ClosetItemType } from "@/types";

const DELETE_RED = "#FF3B30";

type ItemActionMenuProps = {
  item: ClosetItemType | null;
  visible: boolean;
  onClose: () => void;
  onDelete: (item: ClosetItemType) => void;
};

// Shown when an item is held down in the closet
export default function ItemActionMenu({
  item,
  visible,
  onClose,
  onDelete,
}: ItemActionMenuProps) {
  const theme = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Pressable style={styles.backdrop} onPress={onClose}>
        {/* the inner Pressable swallows taps so only the backdrop closes the menu */}
        <Pressable
          onPress={() => undefined}
          style={[styles.sheet, { backgroundColor: theme.background }]}
        >
          <ThemedText type="smallBold" numberOfLines={1} style={styles.title}>
            {item?.name ?? ""}
          </ThemedText>

          <Pressable
            onPress={() => {
              if (item) onDelete(item);
            }}
            accessibilityRole="button"
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
          >
            <Ionicons name="trash-outline" size={20} color={DELETE_RED} />
            <ThemedText type="default" style={{ color: DELETE_RED }}>
              Delete
            </ThemedText>
          </Pressable>

          <Pressable
            onPress={onClose}
            accessibilityRole="button"
            style={({ pressed }) => [styles.option, pressed && styles.pressed]}
          >
            <Ionicons name="close" size={20} color={theme.text} />
            <ThemedText type="default">Cancel</ThemedText>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.five,
    gap: Spacing.two,
  },
  title: {
    textAlign: "center",
    paddingBottom: Spacing.two,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
    paddingVertical: Spacing.three,
  },
  pressed: {
    opacity: 0.6,
  },
});
