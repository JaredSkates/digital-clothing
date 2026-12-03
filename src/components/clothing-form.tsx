import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { CATEGORIES, MATERIALS, SUB_CATEGORIES } from "@/constants/closet";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { Category, Material, SubCategory } from "@/types";
import { isValidHexCode } from "@/utils/color-helper";
import { Host, Picker } from "@expo/ui";
import { ColorPicker, Host as SwiftUIHost } from "@expo/ui/swift-ui";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, TextInput } from "react-native";

type ClothingFormProps = {
  colorHex: string;
  onColorChange: (colorHex: string) => void;
  onSubmit: (values: {
    name: string;
    category: Category;
    subCategory: SubCategory;
    colorHex: string;
    material: Material;
  }) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
};

export default function ClothingForm({
  colorHex,
  onColorChange,
  onSubmit,
  isSubmitting,
  errorMessage,
}: ClothingFormProps) {
  const theme = useTheme();

  // Local form state (isolated from the database and image picker)
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category | "">("");
  const [subCategory, setSubCategory] = useState<SubCategory | "">("");
  const [material, setMaterial] = useState<Material>("other");
  const subCategories = category ? SUB_CATEGORIES[category] : [];

  const canSubmit =
    name.trim() !== "" &&
    category !== "" &&
    subCategory !== "" &&
    isValidHexCode(colorHex);

  const handleSubmit = () => {
    if (!canSubmit || !category || !subCategory) return;
    onSubmit({
      name: name.trim(),
      category,
      subCategory,
      colorHex: colorHex.trim().startsWith("#")
        ? colorHex.trim()
        : `#${colorHex.trim()}`,
      material,
    });
  };

  return (
    <ThemedView style={styles.container}>
      {/* Clothing Name Input */}
      <ThemedText type="smallBold" themeColor="textSecondary">
        Name
      </ThemedText>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: theme.textSecondary,
            color: theme.text,
          },
        ]}
        placeholder="e.g. Navy wool blazer"
        placeholderTextColor={theme.textSecondary}
        autoCapitalize="words"
        value={name}
        onChangeText={setName}
      />

      {/* Category Picker Dropdown */}
      <ThemedView style={styles.row}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Category
        </ThemedText>
        <Host matchContents ignoreSafeArea="all">
          <Picker
            selectedValue={category}
            onValueChange={(val) => {
              setCategory(val as Category);
              setSubCategory("");
            }}
          >
            <Picker.Item label="Select a category" value="" />
            {CATEGORIES.map((cat) => (
              <Picker.Item key={cat} label={cat} value={cat} />
            ))}
          </Picker>
        </Host>
      </ThemedView>

      <ThemedView style={styles.row}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Subcategory
        </ThemedText>
        <Host matchContents ignoreSafeArea="all">
          <Picker
            selectedValue={subCategory}
            onValueChange={(val) => setSubCategory(val as SubCategory)}
          >
            <Picker.Item label="Select a type" value="" />
            {subCategories.map((type) => (
              <Picker.Item key={type} label={type} value={type} />
            ))}
          </Picker>
        </Host>
      </ThemedView>

      <ThemedView style={styles.colorSection}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Color
        </ThemedText>
        <ThemedView style={styles.colorInputRow}>
          <ThemedView
            style={[
              styles.colorPreview,
              {
                backgroundColor: isValidHexCode(colorHex)
                  ? colorHex.startsWith("#")
                    ? colorHex
                    : `#${colorHex}`
                  : theme.backgroundElement,
                borderColor: theme.textSecondary,
              },
            ]}
          />
          {Platform.OS === "ios" ? (
            <SwiftUIHost
              matchContents={{ vertical: true }}
              style={styles.nativeColorPicker}
            >
              <ColorPicker
                label="Choose color"
                supportsOpacity={false}
                selection={
                  isValidHexCode(colorHex)
                    ? colorHex.startsWith("#")
                      ? colorHex
                      : `#${colorHex}`
                    : "#FFFFFF"
                }
                onSelectionChange={onColorChange}
              />
            </SwiftUIHost>
          ) : (
            <TextInput
              style={[
                styles.input,
                styles.colorInput,
                {
                  backgroundColor: theme.backgroundElement,
                  borderColor: theme.textSecondary,
                  color: theme.text,
                },
              ]}
              placeholder="Tap the photo or enter a code"
              placeholderTextColor={theme.textSecondary}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={7}
              value={colorHex}
              onChangeText={onColorChange}
            />
          )}
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.row}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Material
        </ThemedText>
        <Host matchContents ignoreSafeArea="all">
          <Picker
            selectedValue={material}
            onValueChange={(val) => setMaterial(val as Material)}
          >
            {MATERIALS.map((value) => (
              <Picker.Item
                key={value}
                label={
                  value === "other"
                    ? "Other (default)"
                    : value.charAt(0).toUpperCase() + value.slice(1)
                }
                value={value}
              />
            ))}
          </Picker>
        </Host>
      </ThemedView>

      {/* Submit Action Button */}
      <Pressable
        disabled={!canSubmit || isSubmitting}
        onPress={handleSubmit}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <ThemedView
          type={canSubmit ? "primary" : "backgroundSelected"}
          style={styles.submit}
        >
          <ThemedText
            type="smallBold"
            themeColor={canSubmit ? "primaryText" : "textSecondary"}
          >
            {isSubmitting ? "Saving..." : "Save item"}
          </ThemedText>
        </ThemedView>
      </Pressable>
      {errorMessage ? (
        <ThemedText type="small" style={styles.error}>
          {errorMessage}
        </ThemedText>
      ) : null}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: "stretch", gap: Spacing.three },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  input: {
    height: 44,
    paddingHorizontal: Spacing.three,
    borderWidth: 1,
    borderRadius: Spacing.two,
  },
  colorSection: { gap: Spacing.two },
  colorInputRow: {
    flexDirection: "row",
    gap: Spacing.two,
    alignItems: "center",
  },
  colorPreview: {
    width: 40,
    height: 40,
    borderRadius: Spacing.two,
    borderWidth: 1,
  },
  colorInput: {
    flex: 1,
  },
  nativeColorPicker: {
    flex: 1,
  },
  submit: {
    alignItems: "center",
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
  pressed: { opacity: 0.7 },
  error: { color: "#D92D20" },
});
