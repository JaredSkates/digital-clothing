import Chip from "@/components/ui/chip";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import {
    CATEGORIES,
    FORMALITIES,
    GARMENT_CATEGORIES,
    MATERIALS,
    STYLES,
    SUB_CATEGORIES,
    WARMTH_LEVELS,
    WEATHER_RESISTANCE_LEVELS,
} from "@/constants/closet";
import { CATEGORY_ATTRIBUTES, SUBCATEGORY_DEFAULTS } from "@/constants/presets";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { isValidHexCode } from "@/lib/outfit/helpers/color-helper";
import type {
    Category,
    Fit,
    Formality,
    Length,
    Material,
    Silhouette,
    Style,
    SubCategory,
    WarmthLevel,
    WeatherResistance,
} from "@/types";
import { Host, Picker } from "@expo/ui";
import { ColorPicker, Host as SwiftUIHost } from "@expo/ui/swift-ui";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, TextInput } from "react-native";

export type ClothingFormValues = {
  name: string;
  category: Category;
  subCategory: SubCategory;
  colorHex: string;
  materials: Material[];
  size: string;
  fit: Fit | "";
  silhouette: Silhouette | "";
  length: Length | "";
  warmth: WarmthLevel;
  waterResistance: WeatherResistance;
  windResistance: WeatherResistance;
  formalities: Formality[];
  styles: Style[];
};

type ClothingFormProps = {
  colorHex: string;
  onColorChange: (colorHex: string) => void;
  onSubmit: (values: ClothingFormValues) => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
};

function toggleSelection<T extends string>(
  values: T[],
  value: T,
  limit?: number,
): T[] {
  if (values.includes(value)) return values.filter((entry) => entry !== value);
  if (limit !== undefined && values.length >= limit) return values;
  return [...values, value];
}

function formatLabel(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replaceAll("-", " ")
    .split(" ")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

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
  const [materials, setMaterials] = useState<Material[]>(["other"]);
  const [size, setSize] = useState("");
  const [fit, setFit] = useState<Fit | "">("");
  const [silhouette, setSilhouette] = useState<Silhouette | "">("");
  const [length, setLength] = useState<Length | "">("");
  const [warmth, setWarmth] = useState<WarmthLevel>(1);
  const [waterResistance, setWaterResistance] = useState<WeatherResistance>(0);
  const [windResistance, setWindResistance] = useState<WeatherResistance>(0);
  const [formalities, setFormalities] = useState<Formality[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<Style[]>([]);
  const subCategories = category ? SUB_CATEGORIES[category] : [];
  const garmentCategory = GARMENT_CATEGORIES.find(
    (candidate) => candidate === category,
  );
  const categoryAttributes = garmentCategory
    ? CATEGORY_ATTRIBUTES[garmentCategory]
    : null;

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
      materials,
      size: size.trim(),
      fit,
      silhouette,
      length,
      warmth,
      waterResistance,
      windResistance,
      formalities,
      styles: selectedStyles,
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
            backgroundColor: theme.backgroundCard,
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
                  : theme.backgroundCard,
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
                label={colorHex ?? ""}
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
                  backgroundColor: theme.backgroundCard,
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

      {/* Category Picker Dropdown */}
      <ThemedView style={styles.row}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Category
        </ThemedText>
        <Host matchContents ignoreSafeArea="all">
          <Picker
            selectedValue={category}
            onValueChange={(val) => {
              setCategory(val as Category | "");
              setSubCategory("");
              setFit("");
              setSilhouette("");
              setLength("");
            }}
          >
            <Picker.Item label="Select a category" value="" />
            {CATEGORIES.map((cat) => (
              <Picker.Item key={cat} label={formatLabel(cat)} value={cat} />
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
            onValueChange={(val) => {
              const nextSubCategory = val as SubCategory | "";
              setSubCategory(nextSubCategory);
              if (nextSubCategory) {
                const defaults = SUBCATEGORY_DEFAULTS[nextSubCategory];
                setWarmth(defaults?.warmth ?? 1);
                setFormalities([...(defaults?.formalities ?? [])]);
                setMaterials(defaults?.materials ?? ["other"]);
                setFit(defaults?.fit ?? "");
                setSilhouette(defaults?.silhouette ?? "");
                setLength(defaults?.length ?? "");
              } else {
                setWarmth(1);
                setFormalities([]);
                setMaterials(["other"]);
                setFit("");
                setSilhouette("");
                setLength("");
              }
            }}
          >
            <Picker.Item label="Select a type" value="" />
            {subCategories.map((type) => (
              <Picker.Item key={type} label={formatLabel(type)} value={type} />
            ))}
          </Picker>
        </Host>
      </ThemedView>

      <ThemedView style={styles.fieldGroup}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Materials (select up to 2)
        </ThemedText>
        <ThemedView style={styles.chips}>
          {MATERIALS.map((value) => (
            <Chip
              key={value}
              label={formatLabel(value)}
              selected={materials.includes(value)}
              onPress={() =>
                setMaterials((current) => toggleSelection(current, value, 2))
              }
            />
          ))}
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.fieldGroup}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Size (optional)
        </ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundCard,
              borderColor: theme.textSecondary,
              color: theme.text,
            },
          ]}
          placeholder="e.g. Medium, 32x30, EU 40"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="characters"
          value={size}
          onChangeText={setSize}
        />
      </ThemedView>

      {categoryAttributes?.fits.length ? (
        <ThemedView style={styles.row}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            Fit
          </ThemedText>
          <Host matchContents ignoreSafeArea="all">
            <Picker
              selectedValue={fit}
              onValueChange={(value) => setFit(value as Fit | "")}
            >
              <Picker.Item label="Not specified" value="" />
              {categoryAttributes.fits.map((value) => (
                <Picker.Item
                  key={value}
                  label={formatLabel(value)}
                  value={value}
                />
              ))}
            </Picker>
          </Host>
        </ThemedView>
      ) : null}

      {categoryAttributes?.silhouettes.length ? (
        <ThemedView style={styles.row}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            Silhouette
          </ThemedText>
          <Host matchContents ignoreSafeArea="all">
            <Picker
              selectedValue={silhouette}
              onValueChange={(value) => setSilhouette(value as Silhouette | "")}
            >
              <Picker.Item label="Not specified" value="" />
              {categoryAttributes.silhouettes.map((value) => (
                <Picker.Item
                  key={value}
                  label={formatLabel(value)}
                  value={value}
                />
              ))}
            </Picker>
          </Host>
        </ThemedView>
      ) : null}

      {categoryAttributes?.lengths.length ? (
        <ThemedView style={styles.row}>
          <ThemedText type="smallBold" themeColor="textSecondary">
            Length
          </ThemedText>
          <Host matchContents ignoreSafeArea="all">
            <Picker
              selectedValue={length}
              onValueChange={(value) => setLength(value as Length | "")}
            >
              <Picker.Item label="Not specified" value="" />
              {categoryAttributes.lengths.map((value) => (
                <Picker.Item
                  key={value}
                  label={formatLabel(value)}
                  value={value}
                />
              ))}
            </Picker>
          </Host>
        </ThemedView>
      ) : null}

      <ThemedView style={styles.row}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Warmth
        </ThemedText>
        <Host matchContents ignoreSafeArea="all">
          <Picker
            selectedValue={warmth}
            onValueChange={(value) => setWarmth(value as WarmthLevel)}
          >
            {WARMTH_LEVELS.map((level) => (
              <Picker.Item
                key={level.value}
                label={`${level.value} · ${formatLabel(level.label)}`}
                value={level.value}
              />
            ))}
          </Picker>
        </Host>
      </ThemedView>

      <ThemedView style={styles.row}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Water resistance
        </ThemedText>
        <Host matchContents ignoreSafeArea="all">
          <Picker
            selectedValue={waterResistance}
            onValueChange={(value) =>
              setWaterResistance(value as WeatherResistance)
            }
          >
            {WEATHER_RESISTANCE_LEVELS.map((level) => (
              <Picker.Item
                key={level.value}
                label={`${level.value} · ${formatLabel(level.label)}`}
                value={level.value}
              />
            ))}
          </Picker>
        </Host>
      </ThemedView>

      <ThemedView style={styles.row}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Wind resistance
        </ThemedText>
        <Host matchContents ignoreSafeArea="all">
          <Picker
            selectedValue={windResistance}
            onValueChange={(value) =>
              setWindResistance(value as WeatherResistance)
            }
          >
            {WEATHER_RESISTANCE_LEVELS.map((level) => (
              <Picker.Item
                key={level.value}
                label={`${level.value} · ${formatLabel(level.label)}`}
                value={level.value}
              />
            ))}
          </Picker>
        </Host>
      </ThemedView>

      <ThemedView style={styles.fieldGroup}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Formality
        </ThemedText>
        <ThemedView style={styles.chips}>
          {FORMALITIES.map((value) => (
            <Chip
              key={value}
              label={formatLabel(value)}
              selected={formalities.includes(value)}
              onPress={() =>
                setFormalities((current) => toggleSelection(current, value))
              }
            />
          ))}
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.fieldGroup}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Style
        </ThemedText>
        <ThemedView style={styles.chips}>
          {STYLES.map((value) => (
            <Chip
              key={value}
              label={formatLabel(value)}
              selected={selectedStyles.includes(value)}
              onPress={() =>
                setSelectedStyles((current) => toggleSelection(current, value))
              }
            />
          ))}
        </ThemedView>
      </ThemedView>

      {/* Submit Action Button */}
      <Pressable
        disabled={!canSubmit || isSubmitting}
        onPress={handleSubmit}
        style={({ pressed }) => pressed && styles.pressed}
      >
        <ThemedView
          type={canSubmit ? "primary" : "backgroundForeground"}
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
  fieldGroup: { gap: Spacing.two },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.two },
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
