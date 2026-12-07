import Ionicons from "@react-native-vector-icons/ionicons";
import { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import {
  CATEGORIES,
  FORMALITIES,
  MATERIALS,
  STYLES,
  SUB_CATEGORIES,
  WARMTH_LEVELS,
  WEATHER_RESISTANCE_LEVELS,
} from "@/constants/closet";
import { CATEGORY_ATTRIBUTES } from "@/constants/presets";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { ClosetItemType, ClosetItemUpdate } from "@/types";
import { EditableField, FIELD_LABELS, capitalize } from "@/utils/closet-item";
import { normalizeHex } from "@/utils/color";

type Value = string | number | null;
type EditorValue = Value | string[];
type Option = { value: Value; label: string };
type MultiSelectField = "material" | "formality" | "style";
type EditorField = EditableField | "waterResistance" | "windResistance";
type ResistanceLevel = NonNullable<ClosetItemUpdate["waterResistance"]>;

const NOT_SET: Option = { value: null, label: "Not set" };
const DANGER = "#FF3B30";
const PRESET_COLORS = [
  "#000000",
  "#FFFFFF",
  "#808080",
  "#8B4513",
  "#FF0000",
  "#FFA500",
  "#FFFF00",
  "#008000",
  "#0000FF",
  "#800080",
];

function getCategoryAttributes(category: ClosetItemType["category"]) {
  if (category in CATEGORY_ATTRIBUTES) {
    return CATEGORY_ATTRIBUTES[category as keyof typeof CATEGORY_ATTRIBUTES];
  }
  return null;
}

function fieldLabel(field: EditorField): string {
  return FIELD_LABELS[field];
}

function parseWeatherResistance(value: EditorValue): ResistanceLevel {
  if (value === null) {
    return 0;
  }
  if (Array.isArray(value) || typeof value !== "number") {
    throw new Error("Choose a valid resistance level.");
  }
  const match = WEATHER_RESISTANCE_LEVELS.find(
    (level) => level.value === value,
  );
  if (!match) {
    throw new Error("Choose a valid resistance level.");
  }
  return match.value as ResistanceLevel;
}

function withNotSet(values: readonly string[]): Option[] {
  return [
    NOT_SET,
    ...values.map((value) => ({ value, label: capitalize(value) })),
  ];
}

function optionsFor(field: EditorField, item: ClosetItemType): Option[] {
  switch (field) {
    case "category":
      return CATEGORIES.map((category) => ({
        value: category,
        label: capitalize(category.replace(/([A-Z])/g, " $1")),
      }));
    case "subcategory":
      return SUB_CATEGORIES[item.category].map((value) => ({
        value,
        label: capitalize(value),
      }));
    case "material":
      return withNotSet(MATERIALS);
    case "fit":
      return withNotSet(getCategoryAttributes(item.category)?.fits ?? []);
    case "silhouette":
      return withNotSet(
        getCategoryAttributes(item.category)?.silhouettes ?? [],
      );
    case "length":
      return withNotSet(getCategoryAttributes(item.category)?.lengths ?? []);
    case "formality":
      return withNotSet(FORMALITIES);
    case "style":
      return withNotSet(STYLES);
    case "warmth":
      return WARMTH_LEVELS.map((level) => ({
        value: level.value,
        label: `${level.value} · ${capitalize(level.label)}`,
      }));
    case "waterResistance":
    case "windResistance":
      return WEATHER_RESISTANCE_LEVELS.map((level) => ({
        value: level.value,
        label: `${level.value} · ${capitalize(level.label)}`,
      }));
    default:
      return [];
  }
}

function isMultiSelectField(field: EditorField): field is MultiSelectField {
  return field === "material" || field === "formality" || field === "style";
}

function selectedValues(
  field: MultiSelectField,
  item: ClosetItemType,
): string[] {
  switch (field) {
    case "material":
      return item.materials ?? [];
    case "formality":
      return item.formalities;
    case "style":
      return item.styles;
  }
}

type ItemFieldEditorProps = {
  field: EditorField;
  item: ClosetItemType;
  onSave: (changes: ClosetItemUpdate) => Promise<void>;
  onClose: () => void;
};

function selectedValue(field: EditorField, item: ClosetItemType): unknown {
  switch (field) {
    case "subcategory":
      return item.subCategory;
    case "color":
      return item.colorHex;
    case "material":
      return item.materials?.[0] ?? null;
    case "formality":
      return item.formalities[0] ?? null;
    case "style":
      return item.styles[0] ?? null;
    case "waterResistance":
      return item.waterResistance;
    case "windResistance":
      return item.windResistance;
    default:
      return item[field];
  }
}

function toChanges(
  field: EditorField,
  value: EditorValue,
  item: ClosetItemType,
): ClosetItemUpdate {
  switch (field) {
    case "name":
      if (typeof value !== "string" || value.trim() === "") {
        throw new Error("Name cannot be empty.");
      }
      return { name: value };
    case "category": {
      const category = CATEGORIES.find((candidate) => candidate === value);
      if (!category) throw new Error("Choose a valid category.");
      const subCategory = SUB_CATEGORIES[category][0];
      const rules = getCategoryAttributes(category);

      const changes: ClosetItemUpdate = { category, subCategory };

      if (!rules || !rules.fits.includes(item.fit as never)) {
        changes.fit = null;
      }
      if (!rules || !rules.silhouettes.includes(item.silhouette as never)) {
        changes.silhouette = null;
      }
      if (!rules || !rules.lengths.includes(item.length as never)) {
        changes.length = null;
      }

      return changes;
    }
    case "subcategory": {
      const subCategory = SUB_CATEGORIES[item.category].find(
        (candidate) => candidate === value,
      );
      if (!subCategory) throw new Error("Choose a valid subcategory.");
      return { subCategory };
    }
    case "color": {
      if (Array.isArray(value)) throw new Error("Enter a valid hex color.");
      const colorHex = normalizeHex(typeof value === "string" ? value : null);
      if (!colorHex) throw new Error("Enter a valid hex color.");
      return { colorHex };
    }
    case "material": {
      if (!Array.isArray(value)) {
        throw new Error("Choose one or more valid materials.");
      }
      const materials = value.filter(
        (candidate): candidate is (typeof MATERIALS)[number] =>
          MATERIALS.some((material) => material === candidate),
      );
      if (materials.length !== value.length || materials.length > 2) {
        throw new Error("Choose up to two valid materials.");
      }
      return { materials };
    }
    case "fit": {
      if (Array.isArray(value)) throw new Error("Choose a valid fit.");
      if (value === null) return { fit: null };
      const allowedFits = getCategoryAttributes(item.category)?.fits ?? [];
      const fit = allowedFits.find((candidate) => candidate === value);
      if (!fit) throw new Error("Choose a valid fit.");
      return { fit };
    }
    case "silhouette": {
      if (Array.isArray(value)) throw new Error("Choose a valid silhouette.");
      if (value === null) return { silhouette: null };
      const allowedSilhouettes =
        getCategoryAttributes(item.category)?.silhouettes ?? [];
      const silhouette = allowedSilhouettes.find(
        (candidate) => candidate === value,
      );
      if (!silhouette) throw new Error("Choose a valid silhouette.");
      return { silhouette };
    }
    case "length": {
      if (Array.isArray(value)) throw new Error("Choose a valid length.");
      if (value === null) return { length: null };
      const allowedLengths =
        getCategoryAttributes(item.category)?.lengths ?? [];
      const length = allowedLengths.find((candidate) => candidate === value);
      if (!length) throw new Error("Choose a valid length.");
      return { length };
    }
    case "formality": {
      if (!Array.isArray(value)) {
        throw new Error("Choose one or more valid formalities.");
      }
      const formalities = value.filter(
        (candidate): candidate is (typeof FORMALITIES)[number] =>
          FORMALITIES.some((formality) => formality === candidate),
      );
      if (formalities.length !== value.length) {
        throw new Error("Choose valid formalities.");
      }
      return { formalities };
    }
    case "style": {
      if (!Array.isArray(value)) {
        throw new Error("Choose one or more valid styles.");
      }
      const styles = value.filter(
        (candidate): candidate is (typeof STYLES)[number] =>
          STYLES.some((style) => style === candidate),
      );
      if (styles.length !== value.length) {
        throw new Error("Choose valid styles.");
      }
      return { styles };
    }
    case "warmth": {
      if (Array.isArray(value)) throw new Error("Choose a valid warmth level.");
      const warmth = WARMTH_LEVELS.find(
        (level) => level.value === value,
      )?.value;
      if (warmth === undefined) throw new Error("Choose a valid warmth level.");
      return { warmth };
    }
    case "waterResistance":
      return { waterResistance: parseWeatherResistance(value) };
    case "windResistance":
      return { windResistance: parseWeatherResistance(value) };
    case "size":
      if (Array.isArray(value)) throw new Error("Enter a valid size.");
      return { size: typeof value === "string" ? value : null };
    case "wornCount":
      if (Array.isArray(value)) {
        throw new Error("Enter a valid times-worn value.");
      }
      if (typeof value !== "number" || value < 0) {
        throw new Error("Times worn must be zero or greater.");
      }
      return { wornCount: value };
  }
}

// Single-value options save on selection; multi-value options save together.
export default function ItemFieldEditor({
  field,
  item,
  onSave,
  onClose,
}: ItemFieldEditorProps) {
  const theme = useTheme();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const commit = async (value: EditorValue) => {
    setSaving(true);
    setError(null);
    try {
      await onSave(toChanges(field, value, item));
      onClose();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Couldn't save. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const renderBody = () => {
    switch (field) {
      case "name":
        return (
          <TextEditor
            initial={item.name}
            placeholder="e.g. Navy wool blazer"
            allowEmpty={false}
            saving={saving}
            onCommit={commit}
          />
        );
      case "size":
        return (
          <TextEditor
            initial={item.size ?? ""}
            placeholder="e.g. M, 32x30, EU 42"
            allowEmpty
            saving={saving}
            onCommit={commit}
          />
        );
      case "color":
        return (
          <ColorEditor
            initial={item.colorHex}
            saving={saving}
            onCommit={commit}
          />
        );
      case "wornCount":
        return (
          <CountEditor
            initial={item.wornCount}
            saving={saving}
            onCommit={commit}
          />
        );
      default: {
        if (isMultiSelectField(field)) {
          return (
            <MultiOptionList
              field={field}
              options={optionsFor(field, item)}
              selected={selectedValues(field, item)}
              saving={saving}
              onSave={commit}
            />
          );
        }
        const selected = selectedValue(field, item);
        return (
          <OptionList
            options={optionsFor(field, item)}
            selected={selected}
            saving={saving}
            onPick={commit}
          />
        );
      }
    }
  };

  return (
    <Modal
      visible
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
          <View style={styles.header}>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close editor"
            >
              <Ionicons name="close" size={24} color={theme.text} />
            </Pressable>
            <ThemedText type="smallBold">{fieldLabel(field)}</ThemedText>
            <View style={styles.spacer} />
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {renderBody()}
            {error ? (
              <ThemedText type="small" style={styles.error}>
                {error}
              </ThemedText>
            ) : null}
          </ScrollView>
        </SafeAreaView>
      </ThemedView>
    </Modal>
  );
}

function PrimaryButton({
  label,
  disabled,
  onPress,
}: {
  label: string;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable disabled={disabled} onPress={onPress} accessibilityRole="button">
      <ThemedView
        type={disabled ? "backgroundForeground" : "primary"}
        style={styles.primaryButton}
      >
        <ThemedText
          type="smallBold"
          themeColor={disabled ? "textSecondary" : "primaryText"}
        >
          {label}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

function TextEditor({
  initial,
  placeholder,
  allowEmpty,
  saving,
  onCommit,
}: {
  initial: string;
  placeholder: string;
  allowEmpty: boolean;
  saving: boolean;
  onCommit: (value: Value) => void;
}) {
  const theme = useTheme();
  const [text, setText] = useState(initial);
  const trimmed = text.trim();
  const canSave = !saving && (allowEmpty || trimmed !== "");
  const save = () => {
    if (canSave) onCommit(trimmed === "" ? null : trimmed);
  };

  return (
    <>
      <TextInput
        value={text}
        onChangeText={setText}
        onSubmitEditing={save}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        autoFocus
        returnKeyType="done"
        style={[
          styles.input,
          { backgroundColor: theme.backgroundCard, color: theme.text },
        ]}
      />
      <PrimaryButton label="Save" disabled={!canSave} onPress={save} />
    </>
  );
}

function ColorEditor({
  initial,
  saving,
  onCommit,
}: {
  initial: string | null;
  saving: boolean;
  onCommit: (value: Value) => void;
}) {
  const theme = useTheme();
  const [text, setText] = useState(initial ?? "");
  const hex = normalizeHex(text);
  const showHint = text.trim() !== "" && hex === null;

  return (
    <>
      <View style={styles.colorRow}>
        <View
          style={[
            styles.preview,
            { backgroundColor: hex ?? theme.backgroundCard },
          ]}
        />
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="#2B2B2B"
          placeholderTextColor={theme.textSecondary}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={7}
          style={[
            styles.input,
            styles.hexInput,
            { backgroundColor: theme.backgroundCard, color: theme.text },
          ]}
        />
      </View>

      {showHint ? (
        <ThemedText type="small" style={styles.error}>
          Use a hex code like #2B2B2B.
        </ThemedText>
      ) : null}

      <ThemedText type="smallBold" themeColor="textSecondary">
        Quick picks
      </ThemedText>
      <View style={styles.swatches}>
        {PRESET_COLORS.map((preset) => (
          <Pressable
            key={preset}
            onPress={() => setText(preset)}
            accessibilityRole="button"
            accessibilityLabel={`Use ${preset}`}
            style={[
              styles.presetSwatch,
              { backgroundColor: preset },
              hex === preset && {
                borderColor: theme.primary,
                borderWidth: 3,
              },
            ]}
          />
        ))}
      </View>

      <PrimaryButton
        label="Save"
        disabled={saving || hex === null}
        onPress={() => {
          if (hex !== null) onCommit(hex);
        }}
      />
    </>
  );
}

function CountEditor({
  initial,
  saving,
  onCommit,
}: {
  initial: number;
  saving: boolean;
  onCommit: (value: Value) => void;
}) {
  const theme = useTheme();
  const [text, setText] = useState(String(initial));
  const trimmed = text.trim();
  const parsed = /^\d+$/.test(trimmed) ? Number.parseInt(trimmed, 10) : null;
  const current = parsed ?? 0;

  return (
    <>
      <View style={styles.stepper}>
        <Pressable
          onPress={() => setText(String(Math.max(0, current - 1)))}
          accessibilityRole="button"
          accessibilityLabel="Subtract one"
          style={[styles.stepButton, { backgroundColor: theme.backgroundCard }]}
        >
          <Ionicons name="remove" size={22} color={theme.text} />
        </Pressable>

        <TextInput
          value={text}
          onChangeText={setText}
          keyboardType="number-pad"
          style={[
            styles.input,
            styles.countInput,
            { backgroundColor: theme.backgroundCard, color: theme.text },
          ]}
        />

        <Pressable
          onPress={() => setText(String(current + 1))}
          accessibilityRole="button"
          accessibilityLabel="Add one"
          style={[styles.stepButton, { backgroundColor: theme.backgroundCard }]}
        >
          <Ionicons name="add" size={22} color={theme.text} />
        </Pressable>
      </View>

      <PrimaryButton
        label="Save"
        disabled={saving || parsed === null}
        onPress={() => {
          if (parsed !== null) onCommit(parsed);
        }}
      />
    </>
  );
}

function OptionList({
  options,
  selected,
  saving,
  onPick,
}: {
  options: Option[];
  selected: unknown;
  saving: boolean;
  onPick: (value: Value) => void;
}) {
  const theme = useTheme();

  return (
    <View style={styles.optionList}>
      {options.map((option, index) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={`${index}:${String(option.value)}`}
            disabled={saving}
            onPress={() => onPick(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.option,
              { backgroundColor: theme.backgroundCard },
              pressed && styles.pressed,
            ]}
          >
            <ThemedText type="default">{option.label}</ThemedText>
            {isSelected ? (
              <Ionicons name="checkmark" size={20} color={theme.primary} />
            ) : null}
          </Pressable>
        );
      })}
    </View>
  );
}

function MultiOptionList({
  field,
  options,
  selected: initialSelected,
  saving,
  onSave,
}: {
  field: MultiSelectField;
  options: Option[];
  selected: string[];
  saving: boolean;
  onSave: (value: string[]) => void;
}) {
  const theme = useTheme();
  const [selected, setSelected] = useState(initialSelected);
  const selectionLimit = field === "material" ? 2 : undefined;

  const toggle = (option: Option) => {
    const optionValue = option.value;
    if (optionValue === null) {
      setSelected([]);
      return;
    }
    if (typeof optionValue !== "string") return;

    setSelected((current) => {
      if (current.includes(optionValue)) {
        return current.filter((value) => value !== optionValue);
      }
      if (selectionLimit !== undefined && current.length >= selectionLimit) {
        return current;
      }
      return [...current, optionValue];
    });
  };

  return (
    <View style={styles.optionList}>
      <ThemedText type="small" themeColor="textSecondary">
        {field === "material"
          ? "Select up to 2 materials."
          : "Select all that apply."}
      </ThemedText>
      {options.map((option, index) => {
        const isSelected =
          option.value === null
            ? selected.length === 0
            : selected.includes(String(option.value));
        const limitReached =
          selectionLimit !== undefined &&
          selected.length >= selectionLimit &&
          !isSelected &&
          option.value !== null;

        return (
          <Pressable
            key={`${index}:${String(option.value)}`}
            disabled={saving || limitReached}
            onPress={() => toggle(option)}
            accessibilityRole="button"
            accessibilityState={{
              selected: isSelected,
              disabled: saving || limitReached,
            }}
            style={({ pressed }) => [
              styles.option,
              { backgroundColor: theme.backgroundCard },
              (pressed || limitReached) && styles.pressed,
            ]}
          >
            <ThemedText type="default">{option.label}</ThemedText>
            {isSelected ? (
              <Ionicons name="checkmark" size={20} color={theme.primary} />
            ) : null}
          </Pressable>
        );
      })}
      <PrimaryButton
        label="Save"
        disabled={saving}
        onPress={() => onSave(selected)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  spacer: {
    width: 24,
  },
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.five,
    gap: Spacing.three,
  },
  input: {
    height: 48,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    fontSize: 16,
  },
  primaryButton: {
    alignItems: "center",
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
  error: {
    color: DANGER,
  },
  colorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
  },
  preview: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.25)",
  },
  hexInput: {
    flex: 1,
  },
  swatches: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  presetSwatch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: "rgba(0,0,0,0.25)",
  },
  centered: {
    textAlign: "center",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
  },
  stepButton: {
    width: 48,
    height: 48,
    borderRadius: Spacing.two,
    justifyContent: "center",
    alignItems: "center",
  },
  countInput: {
    flex: 1,
    textAlign: "center",
  },
  optionList: {
    gap: Spacing.two,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    borderRadius: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
});
