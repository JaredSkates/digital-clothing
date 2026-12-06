import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import {
    sampleImageColorAtPosition,
    type SampleableImage,
} from "@/utils/image-color";
import Ionicons from "@react-native-vector-icons/ionicons";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import {
    Platform,
    Pressable,
    StyleSheet,
    View,
    type GestureResponderEvent,
    type LayoutChangeEvent,
} from "react-native";

export type UploadProps = {
  image: string | null;
  colorSampler: SampleableImage | null;
  isPreparingColorSampler: boolean;
  onSelectImage: () => void;
  onTakePhoto: () => void;
  onPickColor: (colorHex: string) => void;
};

export default function ImageUploader({
  image,
  colorSampler,
  isPreparingColorSampler,
  onSelectImage,
  onTakePhoto,
  onPickColor,
}: UploadProps) {
  const theme = useTheme();
  const [isPickingColor, setIsPickingColor] = useState(false);
  const [frame, setFrame] = useState({ width: 0, height: 0 });

  useEffect(() => {
    setIsPickingColor(false);
  }, [image]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setFrame({ width, height });
  };

  const handleImagePress = (event: GestureResponderEvent) => {
    if (!colorSampler || frame.width === 0 || frame.height === 0) return;

    const { locationX, locationY } = event.nativeEvent;
    const colorHex = sampleImageColorAtPosition(
      colorSampler,
      locationX,
      locationY,
      frame.width,
      frame.height,
    );
    if (colorHex) onPickColor(colorHex);
  };

  return (
    <>
      {image ? (
        <View style={styles.imageFrame} onLayout={handleLayout}>
          <Image
            source={{ uri: image }}
            style={StyleSheet.absoluteFill}
            contentFit="contain"
            transition={200}
          />
          {isPickingColor && colorSampler && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tap the clothing photo to sample its color"
              onPress={handleImagePress}
              style={StyleSheet.absoluteFill}
            >
              <View pointerEvents="none" style={styles.samplingHint}>
                <ThemedText type="smallBold" style={styles.samplingText}>
                  Tap the garment color
                </ThemedText>
              </View>
            </Pressable>
          )}
        </View>
      ) : (
        <ThemedView
          style={[
            styles.imageFrame,
            styles.placeholder,
            { borderColor: theme.textSecondary },
          ]}
        />
      )}

      {image && Platform.OS !== "ios" && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: isPickingColor }}
          disabled={!colorSampler || isPreparingColorSampler}
          onPress={() => setIsPickingColor((picking) => !picking)}
          style={({ pressed }) => [
            pressed && styles.pressed,
            (!colorSampler || isPreparingColorSampler) && styles.disabled,
          ]}
        >
          <ThemedView type="backgroundCard" style={styles.colorPickerButton}>
            <ThemedText type="smallBold">
              {isPreparingColorSampler
                ? "Preparing photo..."
                : colorSampler
                  ? isPickingColor
                    ? "Done picking"
                    : "Pick color from photo"
                  : "Photo color picker unavailable"}
            </ThemedText>
          </ThemedView>
        </Pressable>
      )}

      <ThemedView style={styles.buttons}>
        <Pressable style={styles.button} onPress={onSelectImage}>
          <ThemedView type="backgroundCard" style={styles.buttonInner}>
            <Ionicons name="images-outline" size={18} color={theme.text} />
            <ThemedText type="small">Gallery</ThemedText>
          </ThemedView>
        </Pressable>

        <Pressable style={styles.button} onPress={onTakePhoto}>
          <ThemedView type="backgroundCard" style={styles.buttonInner}>
            <Ionicons name="camera-outline" size={18} color={theme.text} />
            <ThemedText type="small">Camera</ThemedText>
          </ThemedView>
        </Pressable>
      </ThemedView>
    </>
  );
}

const styles = StyleSheet.create({
  imageFrame: {
    width: "100%",
    height: 300,
    borderRadius: Spacing.three,
    overflow: "hidden",
  },
  placeholder: {
    borderWidth: 2,
    borderStyle: "dashed",
  },
  colorPickerButton: {
    alignItems: "center",
    paddingVertical: Spacing.two,
    borderRadius: Spacing.two,
  },
  samplingHint: {
    alignSelf: "center",
    marginTop: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Spacing.two,
    backgroundColor: "rgba(0,0,0,0.65)",
  },
  samplingText: { color: "#FFFFFF" },
  buttons: {
    flexDirection: "row",
    gap: Spacing.two,
  },
  pressed: { opacity: 0.7 },
  disabled: { opacity: 0.5 },
  button: {
    flex: 1,
  },
  buttonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
});
