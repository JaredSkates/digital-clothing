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

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  FITS,
  FORMALITIES,
  MATERIALS,
  PRESET_COLORS,
  RESISTANCE,
  STYLES,
  SUBCATEGORIES,
  WARMTH_LABELS,
  WARMTH_LEVELS,
} from "@/constants/clothing";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { ClosetItem, ClothingItemUpdate } from "@/types/clothing";
import { EditableField, FIELD_LABELS, capitalize } from "@/utils/closet-item";
import { normalizeHex } from "@/utils/color";

type Value = string | number | null;
type Option = { value: Value; label: string };

const NOT_SET: Option = { value: null, label: "Not set" };
const DANGER = "#FF3B30";

function withNotSet(values: readonly string[]): Option[] {
  return [
    NOT_SET,
    ...values.map((value) => ({ value, label: capitalize(value) })),
  ];
}

function optionsFor(field: EditableField, item: ClosetItem): Option[] {
  switch (field) {
    case "category":
      return CATEGORIES.map((category) => ({
        value: category,
        label: CATEGORY_LABELS[category],
      }));
    case "subcategory":
      return withNotSet(SUBCATEGORIES[item.category]);
    case "material":
      return withNotSet(MATERIALS);
    case "fit":
      return withNotSet(FITS);
    case "formality":
      return withNotSet(FORMALITIES);
    case "style":
      return withNotSet(STYLES);
    case "warmth":
      return [
        NOT_SET,
        ...WARMTH_LEVELS.map((level) => ({
          value: level,
          label: `${level} · ${WARMTH_LABELS[level]}`,
        })),
      ];
    case "resistance":
      return withNotSet(RESISTANCE);
    default:
      return [];
  }
}

type ItemFieldEditorProps = {
  field: EditableField;
  item: ClosetItem;
  onSave: (changes: ClothingItemUpdate) => Promise<void>;
  onClose: () => void;
};

// One editor for every field on the item page. Options save as soon as they're tapped.
export default function ItemFieldEditor({
  field,
  item,
  onSave,
  onClose,
}: ItemFieldEditorProps) {
  const theme = useTheme();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const commit = async (value: Value) => {
    setSaving(true);
    setError(null);
    try {
      await onSave({ [field]: value } as ClothingItemUpdate);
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
            initial={item.color}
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
        const selected: unknown = item[field];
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
            <ThemedText type="smallBold">{FIELD_LABELS[field]}</ThemedText>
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
        type={disabled ? "backgroundSelected" : "primary"}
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
          { backgroundColor: theme.backgroundElement, color: theme.text },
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
            { backgroundColor: hex ?? theme.backgroundElement },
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
            { backgroundColor: theme.backgroundElement, color: theme.text },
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

      {initial ? (
        <Pressable
          disabled={saving}
          onPress={() => onCommit(null)}
          accessibilityRole="button"
        >
          <ThemedText
            type="small"
            themeColor="textSecondary"
            style={styles.centered}
          >
            Remove color
          </ThemedText>
        </Pressable>
      ) : null}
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
          style={[styles.stepButton, { backgroundColor: theme.backgroundElement }]}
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
            { backgroundColor: theme.backgroundElement, color: theme.text },
          ]}
        />

        <Pressable
          onPress={() => setText(String(current + 1))}
          accessibilityRole="button"
          accessibilityLabel="Add one"
          style={[styles.stepButton, { backgroundColor: theme.backgroundElement }]}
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
      {options.map((option) => {
        const isSelected = option.value === selected;
        return (
          <Pressable
            key={String(option.value)}
            disabled={saving}
            onPress={() => onPick(option.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: isSelected }}
            style={({ pressed }) => [
              styles.option,
              { backgroundColor: theme.backgroundElement },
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
