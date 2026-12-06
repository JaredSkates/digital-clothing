import { useAuth } from "@clerk/expo";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import ClothingForm, {
  type ClothingFormValues,
} from "@/components/closet/clothing-form";
import ImageUploader from "@/components/closet/upload";
import { ThemedView } from "@/components/ui/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useImagePicker } from "@/hooks/use-img-picker";
import { useTheme } from "@/hooks/use-theme";
import { createClosetItem } from "@/services/api-closet";
import type { CreateClosetItemInput } from "@/types";

export default function ModalScreen() {
  const router = useRouter();
  const { getToken } = useAuth();
  const theme = useTheme();
  // Keep the recommender's image sampling and detailed clothing form.
  const {
    localImgUri,
    colorSampler,
    isPreparingColorSampler,
    selectImage,
    takePhoto,
  } = useImagePicker();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [colorHex, setColorHex] = useState("");
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    setColorHex("");
  }, [localImgUri]);

  const saveItem = async (formValues: ClothingFormValues) => {
    if (!localImgUri) return;

    try {
      setIsSubmitting(true);

      // TODO: Upload localImgUri to S3 and get back the permanent public HTTPS URL
      // const publicS3Url = await uploadToS3(localImgUri);
      const publicS3Url = localImgUri; // Temporary placeholder until S3 is integrated

      const payload: CreateClosetItemInput = {
        name: formValues.name,
        category: formValues.category,
        subCategory: formValues.subCategory,
        colorHex: formValues.colorHex,
        materials: formValues.materials,
        size: formValues.size.trim() || null,
        fit: formValues.fit || null,
        silhouette: formValues.silhouette || null,
        length: formValues.length || null,
        warmth: formValues.warmth,
        waterResistance: formValues.waterResistance,
        windResistance: formValues.windResistance,
        formalities: formValues.formalities,
        styles: formValues.styles,
        imgUri: publicS3Url,
      };

      await createClosetItem(getToken, payload);
      router.back();
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Unable to save this item.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      {/* exit button */}
      <Pressable
        style={({ pressed }) => [styles.closeButton, pressed && styles.pressed]}
        onPress={() => router.back()}
      >
        <Ionicons name="close" size={28} color={theme.text} />
      </Pressable>

      {/* content */}
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
        >
          <ImageUploader
            image={localImgUri}
            colorSampler={colorSampler}
            isPreparingColorSampler={isPreparingColorSampler}
            onSelectImage={selectImage}
            onTakePhoto={takePhoto}
            onPickColor={setColorHex}
          />
          {localImgUri && (
            <ClothingForm
              colorHex={colorHex}
              onColorChange={setColorHex}
              onSubmit={saveItem}
              isSubmitting={isSubmitting}
              errorMessage={saveError}
            />
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  content: {
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
    paddingHorizontal: Spacing.four,
    paddingTop: 80,
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.three,
  },
  closeButton: {
    position: "absolute",
    top: Spacing.three,
    left: Spacing.three,
    zIndex: 1,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  pressed: { opacity: 0.7 },
});
