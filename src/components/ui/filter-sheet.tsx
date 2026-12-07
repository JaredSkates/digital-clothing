import Ionicons from "@react-native-vector-icons/ionicons";
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import Chip from "@/components/ui/chip";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import {
  CATEGORIES,
  FITS,
  FORMALITIES,
  LENGTHS,
  MATERIALS,
  SILHOUETTES,
  STYLES,
  WARMTH_LEVELS,
  WEATHER_RESISTANCE_LEVELS,
} from "@/constants/closet";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { Category, WarmthLevel, WeatherResistance } from "@/types";
import {
  ClosetFilters,
  EMPTY_FILTERS,
  WornFilter,
  countActiveFilters,
  pruneFilters,
  subcategoryOptions,
  toggle,
} from "@/utils/closet-filter";
import { capitalize } from "@/utils/closet-item";

type Option<T> = { value: T; label: string; swatch?: string };

const WORN_OPTIONS: Option<WornFilter>[] = [
  { value: "any", label: "Any" },
  { value: "never", label: "Never worn" },
  { value: "few", label: "1–4 times" },
  { value: "many", label: "5+ times" },
];

function optionsOf<T extends string>(values: readonly T[]): Option<T>[] {
  return values.map((value) => ({ value, label: capitalize(value) }));
}

type ChipSectionProps<T extends string | number> = {
  title: string;
  options: Option<T>[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  emptyText?: string;
};

function ChipSection<T extends string | number>({
  title,
  options,
  selected,
  onToggle,
  emptyText,
}: ChipSectionProps<T>) {
  return (
    <View style={styles.section}>
      <ThemedText type="smallBold" themeColor="textSecondary">
        {title}
      </ThemedText>

      {options.length === 0 ? (
        <ThemedText type="small" themeColor="textSecondary">
          {emptyText}
        </ThemedText>
      ) : (
        <View style={styles.chips}>
          {options.map((option) => (
            <Chip
              key={String(option.value)}
              label={option.label}
              swatch={option.swatch}
              selected={selected.includes(option.value)}
              onPress={() => onToggle(option.value)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

type FilterSheetProps = {
  visible: boolean;
  filters: ClosetFilters;
  onChange: (filters: ClosetFilters) => void;
  onClose: () => void;
  colors: string[]; // colors that exist in the closet
  sizes: string[]; // sizes that exist in the closet
  matchCount: number;
  totalCount: number;
};

export default function FilterSheet({
  visible,
  filters,
  onChange,
  onClose,
  colors,
  sizes,
  matchCount,
  totalCount,
}: FilterSheetProps) {
  const theme = useTheme();
  const activeCount = countActiveFilters(filters);

  const update = (patch: Partial<ClosetFilters>) =>
    onChange(pruneFilters({ ...filters, ...patch }));

  const categoryOptions: Option<Category>[] = CATEGORIES.map((category) => ({
    value: category,
    label: capitalize(category.replace(/([A-Z])/g, " $1")),
  }));
  const subcategoryChoices = subcategoryOptions(filters.categories).map(
    (value) => ({ value, label: capitalize(value) }),
  );
  const colorOptions: Option<string>[] = colors.map((hex) => ({
    value: hex,
    label: hex,
    swatch: hex,
  }));
  const sizeOptions: Option<string>[] = sizes.map((size) => ({
    value: size,
    label: size,
  }));
  const warmthOptions: Option<WarmthLevel>[] = WARMTH_LEVELS.map((level) => ({
    value: level.value,
    label: `${level.value} · ${capitalize(level.label)}`,
  }));
  const resistanceOptions: Option<WeatherResistance>[] =
    WEATHER_RESISTANCE_LEVELS.map((level) => ({
      value: level.value,
      label: `${level.value} · ${capitalize(level.label)}`,
    }));

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ThemedView style={styles.container}>
        <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
          <View style={styles.header}>
            <Pressable
              onPress={() => onChange(EMPTY_FILTERS)}
              disabled={activeCount === 0}
              hitSlop={8}
            >
              <ThemedText
                type="small"
                themeColor={activeCount > 0 ? "primary" : "textSecondary"}
              >
                Clear all
              </ThemedText>
            </Pressable>

            <ThemedText type="smallBold">Filter</ThemedText>

            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close filters"
            >
              <Ionicons name="close" size={24} color={theme.text} />
            </Pressable>
          </View>

          <ScrollView
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
          >
            <ChipSection
              title="Category"
              options={categoryOptions}
              selected={filters.categories}
              onToggle={(value) =>
                update({ categories: toggle(filters.categories, value) })
              }
            />

            <ChipSection
              title="Subcategory"
              options={subcategoryChoices}
              selected={filters.subcategories}
              onToggle={(value) =>
                update({ subcategories: toggle(filters.subcategories, value) })
              }
            />

            <ChipSection
              title="Color"
              options={colorOptions}
              selected={filters.colors}
              emptyText="Colors appear here once an item has one."
              onToggle={(value) =>
                update({ colors: toggle(filters.colors, value) })
              }
            />

            <ChipSection
              title="Material"
              options={optionsOf(MATERIALS)}
              selected={filters.materials}
              onToggle={(value) =>
                update({ materials: toggle(filters.materials, value) })
              }
            />

            <ChipSection
              title="Fit"
              options={optionsOf(FITS)}
              selected={filters.fits}
              onToggle={(value) =>
                update({ fits: toggle(filters.fits, value) })
              }
            />
            <ChipSection
              title="Silhouette"
              options={optionsOf(SILHOUETTES)}
              selected={filters.silhouettes}
              onToggle={(value) =>
                update({ silhouettes: toggle(filters.silhouettes, value) })
              }
            />

            <ChipSection
              title="Length"
              options={optionsOf(LENGTHS)}
              selected={filters.lengths}
              onToggle={(value) =>
                update({ lengths: toggle(filters.lengths, value) })
              }
            />

            <ChipSection
              title="Formality"
              options={optionsOf(FORMALITIES)}
              selected={filters.formalities}
              onToggle={(value) =>
                update({ formalities: toggle(filters.formalities, value) })
              }
            />

            <ChipSection
              title="Style"
              options={optionsOf(STYLES)}
              selected={filters.styles}
              onToggle={(value) =>
                update({ styles: toggle(filters.styles, value) })
              }
            />

            <ChipSection
              title="Warmth"
              options={warmthOptions}
              selected={filters.warmths}
              onToggle={(value) =>
                update({ warmths: toggle(filters.warmths, value) })
              }
            />

            <ChipSection
              title="Water resistance"
              options={resistanceOptions}
              selected={
                filters.waterResistance != null ? [filters.waterResistance] : []
              }
              onToggle={(value) =>
                update({
                  waterResistance:
                    filters.waterResistance === value ? null : value,
                })
              }
            />

            <ChipSection
              title="Wind resistance"
              options={resistanceOptions}
              selected={
                filters.windResistance != null ? [filters.windResistance] : []
              }
              onToggle={(value) =>
                update({
                  windResistance:
                    filters.windResistance === value ? null : value,
                })
              }
            />
            <ChipSection
              title="Size"
              options={sizeOptions}
              selected={filters.sizes}
              emptyText="Sizes appear here once an item has one."
              onToggle={(value) =>
                update({ sizes: toggle(filters.sizes, value) })
              }
            />

            <ChipSection
              title="Times worn"
              options={WORN_OPTIONS}
              selected={[filters.worn]}
              onToggle={(value) => update({ worn: value })}
            />
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={onClose} accessibilityRole="button">
              <ThemedView type="primary" style={styles.doneButton}>
                <ThemedText type="smallBold" themeColor="primaryText">
                  {activeCount > 0
                    ? `Show ${matchCount} of ${totalCount} items`
                    : `Show all ${totalCount} items`}
                </ThemedText>
              </ThemedView>
            </Pressable>
          </View>
        </SafeAreaView>
      </ThemedView>
    </Modal>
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
  content: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
    gap: Spacing.four,
  },
  section: {
    gap: Spacing.two,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  footer: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
  },
  doneButton: {
    alignItems: "center",
    paddingVertical: Spacing.three,
    borderRadius: Spacing.three,
  },
});
