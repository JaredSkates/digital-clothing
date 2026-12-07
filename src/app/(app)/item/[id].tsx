import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ItemFieldEditor from "@/components/closet/item-field-editor";
import MoreInfo from "@/components/closet/more-info";
import DetailRow from "@/components/ui/detail-row";
import ImageZoom from "@/components/ui/image-zoom";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useClosetItem } from "@/hooks/use-closet-item";
import { useImagePicker } from "@/hooks/use-img-picker";
import { useTheme } from "@/hooks/use-theme";
import {
  EditableField,
  FIELD_LABELS,
  formatField,
  getMoreInfoFields,
} from "@/utils/closet-item";

function showError(title: string, e: unknown) {
  Alert.alert(
    title,
    e instanceof Error ? e.message : "Something went wrong. Please try again.",
  );
}

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { item, status, error, save, changePhoto } = useClosetItem(id);
  const { localImgUri, selectImage, takePhoto } = useImagePicker();
  const [zoomOpen, setZoomOpen] = useState(false);
  const [editing, setEditing] = useState<EditableField | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  // A photo picked from the gallery or camera replaces the item's photo.
  useEffect(() => {
    if (!localImgUri) return;
    changePhoto(localImgUri).catch((e: unknown) =>
      showError("Couldn't change photo", e),
    );
  }, [localImgUri, changePhoto]);

  if (status === "loading") {
    return (
      <ThemedView style={styles.centered}>
        <ActivityIndicator color={theme.textSecondary} />
      </ThemedView>
    );
  }

  if (status === "error") {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="smallBold">Couldn't load this item.</ThemedText>
        <ThemedText themeColor="textSecondary">{error}</ThemedText>
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <ThemedText type="small" themeColor="text">
            Back to closet
          </ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  if (status === "missing" || !item) {
    return (
      <ThemedView style={styles.centered}>
        <ThemedText type="smallBold">This item no longer exists.</ThemedText>
        <Pressable onPress={() => router.back()} accessibilityRole="button">
          <ThemedText type="small" themeColor="text">
            Back to closet
          </ThemedText>
        </Pressable>
      </ThemedView>
    );
  }

  const choosePhoto = () =>
    Alert.alert("Change photo", undefined, [
      { text: "Gallery", onPress: () => void selectImage() },
      { text: "Camera", onPress: () => void takePhoto() },
      { text: "Cancel", style: "cancel" },
    ]);

  const visibleMoreInfoFields = getMoreInfoFields(item);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Back to closet"
            style={styles.headerButton}
          >
            <Ionicons name="chevron-back" size={24} color={theme.text} />
          </Pressable>

          <ThemedText
            type="smallBold"
            numberOfLines={1}
            style={styles.headerTitle}
          >
            {item.name}
          </ThemedText>

          <View style={styles.headerButton} />
        </View>

        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            onPress={() => setZoomOpen(true)}
            accessibilityRole="imagebutton"
            accessibilityLabel="Zoom photo"
            style={styles.photoWrap}
          >
            <Image
              source={{ uri: item.imgUri }}
              style={styles.photo}
              contentFit="cover"
              transition={150}
            />
            <View style={styles.zoomHint}>
              <Ionicons name="expand-outline" size={14} color="#fff" />
              <ThemedText type="small" style={styles.zoomText}>
                Tap to zoom
              </ThemedText>
            </View>
          </Pressable>

          <ThemedView type="backgroundCard" style={styles.card}>
            <DetailRow
              label={FIELD_LABELS.name}
              value={formatField(item, "name")}
              onPress={() => setEditing("name")}
            />
            <DetailRow
              label={FIELD_LABELS.category}
              value={formatField(item, "category")}
              onPress={() => setEditing("category")}
            />
            <DetailRow label="Photo" value="Change" onPress={choosePhoto} />
          </ThemedView>

          <MoreInfo
            onToggle={(open) => {
              // the section opens below the fold, so bring it into view
              if (open) {
                setTimeout(
                  () => scrollRef.current?.scrollToEnd({ animated: true }),
                  150,
                );
              }
            }}
          >
            {visibleMoreInfoFields.map((field) => (
              <DetailRow
                key={field}
                label={FIELD_LABELS[field]}
                value={formatField(item, field)}
                swatch={field === "color" ? item.colorHex : undefined}
                onPress={() => setEditing(field)}
              />
            ))}
          </MoreInfo>
        </ScrollView>
      </SafeAreaView>

      {editing ? (
        <ItemFieldEditor
          field={editing}
          item={item}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      ) : null}

      <ImageZoom
        uri={item.imgUri}
        visible={zoomOpen}
        onClose={() => setZoomOpen(false)}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: Spacing.three,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  headerButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    paddingHorizontal: Spacing.two,
  },
  content: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.three,
  },
  photoWrap: {
    borderRadius: Spacing.three,
    overflow: "hidden",
  },
  photo: {
    width: "100%",
    aspectRatio: 1,
  },
  zoomHint: {
    position: "absolute",
    right: Spacing.two,
    bottom: Spacing.two,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  zoomText: {
    color: "#fff",
  },
  card: {
    borderRadius: Spacing.three,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
});
