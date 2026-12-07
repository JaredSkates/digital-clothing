import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { FORMALITIES, STYLES } from "@/constants/closet";
import { OCCASION_PRESETS } from "@/constants/presets";
import { Spacing } from "@/constants/theme";
import { useClosetItems } from "@/hooks/use-closet-items";
import { useOccasionProfiles } from "@/hooks/use-occasion-profiles";
import { useTheme } from "@/hooks/use-theme";
import type {
  Style as ClothingStyle,
  Formality,
  OccasionProfile,
  SubCategory,
} from "@/types";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DANGER = "#D64545";

// One-tap ideas shown while adding.
const SUGGESTED_OCCASIONS = [
  "Brunch",
  "Wedding",
  "Travel",
  "Concert",
  "Errands",
  "Weekend",
  "Night out",
  "Church",
];

function displayLabel(value: string) {
  return value
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function toggleValue<T extends string>(values: T[], value: T): T[] {
  return values.includes(value)
    ? values.filter((entry) => entry !== value)
    : [...values, value];
}

// only used to pick the occasion you're editing.
function ChoiceChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.selection : theme.backgroundCard,
          borderColor: selected ? theme.selection : theme.backgroundForeground,
        },
        pressed && styles.pressed,
      ]}
    >
      <ThemedText
        type="small"
        themeColor={selected ? "backgroundCard" : "text"}
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

// Soft tinted chip for preferences. "avoid" is red
function SelectChip({
  label,
  selected,
  variant = "prefer",
  onPress,
}: {
  label: string;
  selected: boolean;
  variant?: "prefer" | "avoid";
  onPress: () => void;
}) {
  const theme = useTheme();
  const accent = variant === "avoid" ? DANGER : theme.selection;

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={
        variant === "avoid" && selected ? `${label}, avoided` : label
      }
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        styles.chipRow,
        selected
          ? { backgroundColor: `${accent}1A`, borderColor: accent }
          : {
              backgroundColor: "transparent",
              borderColor: theme.backgroundForeground,
            },
        pressed && styles.pressed,
      ]}
    >
      {selected ? (
        <Ionicons
          name={variant === "avoid" ? "close" : "checkmark"}
          size={14}
          color={accent}
        />
      ) : null}
      <ThemedText
        type="small"
        style={
          selected
            ? {
                color: accent,
                textDecorationLine:
                  variant === "avoid" ? "line-through" : "none",
              }
            : undefined
        }
      >
        {label}
      </ThemedText>
    </Pressable>
  );
}

function Divider() {
  const theme = useTheme();
  return (
    <View
      style={[styles.divider, { backgroundColor: theme.backgroundForeground }]}
    />
  );
}

function CollapsibleSection({
  title,
  count,
  defaultOpen,
  children,
}: {
  title: string;
  count: number;
  defaultOpen: boolean;
  children: ReactNode;
}) {
  const theme = useTheme();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <View style={styles.sectionBody}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={count > 0 ? `${title}, ${count} selected` : title}
        onPress={() => setOpen((v) => !v)}
        style={({ pressed }) => [
          styles.sectionHeader,
          pressed && styles.pressed,
        ]}
      >
        <View style={styles.sectionTitleRow}>
          <ThemedText type="smallBold">{title}</ThemedText>
          {count > 0 ? (
            <View style={[styles.countBadge, { backgroundColor: DANGER }]}>
              <ThemedText type="small" style={styles.countText}>
                {count}
              </ThemedText>
            </View>
          ) : null}
        </View>
        <Ionicons
          name={open ? "chevron-up" : "chevron-down"}
          size={18}
          color={theme.textSecondary}
        />
      </Pressable>
      {open ? children : null}
    </View>
  );
}

export default function OccasionScreen() {
  const theme = useTheme();
  const {
    items,
    loading: closetLoading,
    error: closetError,
    reload: reloadCloset,
  } = useClosetItems();
  const { profiles, loading, loadError, saveError, reload, save } =
    useOccasionProfiles();
  const [selectedId, setSelectedId] = useState("everyday");
  const [newName, setNewName] = useState("");
  const [adding, setAdding] = useState(false);
  const [copyCurrent, setCopyCurrent] = useState(false);
  const stripRef = useRef<ScrollView>(null);

  useFocusEffect(
    useCallback(() => {
      void reload();
      void reloadCloset();
    }, [reload, reloadCloset]),
  );

  const selectedProfile =
    profiles.find((profile) => profile.id === selectedId) ?? profiles[0];
  const availableGarmentTypes = useMemo(
    () =>
      [...new Set(items.map((item) => item.subCategory))].sort((a, b) =>
        displayLabel(a).localeCompare(displayLabel(b)),
      ),
    [items],
  );
  const defaultsById = useMemo(
    () => new Map(OCCASION_PRESETS.map((profile) => [profile.id, profile])),
    [],
  );

  const updateSelected = useCallback(
    async (changes: Partial<OccasionProfile>) => {
      if (!selectedProfile) return;
      const next = profiles.map((profile) =>
        profile.id === selectedProfile.id
          ? { ...profile, ...changes }
          : profile,
      );
      await save(next);
    },
    [profiles, save, selectedProfile],
  );

  const suggestions = useMemo(
    () =>
      SUGGESTED_OCCASIONS.filter(
        (name) =>
          !profiles.some((p) => p.name.toLowerCase() === name.toLowerCase()),
      ),
    [profiles],
  );

  // Pass a name to create straight from a suggestion; otherwise uses the field.
  const createProfile = async (suggested?: string) => {
    const name = (suggested ?? newName).trim();
    if (!name) return;

    // Typing a name that already exists just opens it instead of duplicating.
    const existing = profiles.find(
      (p) => p.name.toLowerCase() === name.toLowerCase(),
    );
    if (existing) {
      setSelectedId(existing.id);
      setNewName("");
      setAdding(false);
      return;
    }

    const source = copyCurrent ? selectedProfile : undefined;
    const profile: OccasionProfile = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      strict: source?.strict ?? false,
      bannedSubCategories: [...(source?.bannedSubCategories ?? [])],
      bannedItemIds: [...(source?.bannedItemIds ?? [])],
      preferredFormalities: [...(source?.preferredFormalities ?? [])],
      preferredStyles: [...(source?.preferredStyles ?? [])],
    };
    if (await save([...profiles, profile])) {
      setSelectedId(profile.id);
      setNewName("");
      setAdding(false);
      setCopyCurrent(false);
      setTimeout(() => stripRef.current?.scrollToEnd({ animated: true }), 150);
    }
  };

  const resetSelected = async () => {
    if (!selectedProfile) return;
    const defaultProfile = defaultsById.get(selectedProfile.id);
    if (defaultProfile) {
      await updateSelected({
        ...defaultProfile,
        bannedSubCategories: [...defaultProfile.bannedSubCategories],
        preferredFormalities: [...defaultProfile.preferredFormalities],
        preferredStyles: [...defaultProfile.preferredStyles],
        bannedItemIds: [],
      });
      return;
    }
    if (
      await save(
        profiles.filter((profile) => profile.id !== selectedProfile.id),
      )
    ) {
      setSelectedId(profiles[0]?.id ?? "everyday");
    }
  };

  const toggleSubCategory = (value: SubCategory) => {
    if (!selectedProfile) return;
    void updateSelected({
      bannedSubCategories: toggleValue(
        selectedProfile.bannedSubCategories,
        value,
      ),
    });
  };

  const toggleStyle = (value: ClothingStyle) => {
    if (!selectedProfile) return;
    void updateSelected({
      preferredStyles: toggleValue(selectedProfile.preferredStyles, value),
    });
  };

  const toggleFormality = (value: Formality) => {
    if (!selectedProfile) return;
    void updateSelected({
      preferredFormalities: toggleValue(
        selectedProfile.preferredFormalities,
        value,
      ),
    });
  };

  const toggleItem = (id: string) => {
    if (!selectedProfile) return;
    void updateSelected({
      bannedItemIds: toggleValue(selectedProfile.bannedItemIds ?? [], id),
    });
  };

  const isPreset = selectedProfile
    ? defaultsById.has(selectedProfile.id)
    : false;
  const bannedTypeCount = selectedProfile?.bannedSubCategories.length ?? 0;
  const bannedItemCount = selectedProfile?.bannedItemIds?.length ?? 0;

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          stickyHeaderIndices={[1]}
        >
          <View style={styles.header}>
            <ThemedText type="small" themeColor="textSecondary">
              OCCASION PROFILE
            </ThemedText>
            <ThemedText
              accessibilityRole="header"
              numberOfLines={1}
              style={styles.title}
            >
              {selectedProfile?.name ?? "Occasion"}
            </ThemedText>
            <ThemedText themeColor="textSecondary">
              {selectedProfile
                ? `The rules and preferences used when picking outfits for ${selectedProfile.name}.`
                : "Set the rules and preferences for each occasion."}
            </ThemedText>
          </View>

          {/* Sticky: always shows which occasion you're editing */}
          <View style={[styles.strip, { backgroundColor: theme.background }]}>
            <View style={styles.stripRow}>
              <ScrollView
                ref={stripRef}
                style={styles.stripScroll}
                horizontal
                keyboardShouldPersistTaps="handled"
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.stripContent}
              >
                {profiles.map((profile) => (
                  <ChoiceChip
                    key={profile.id}
                    label={profile.name}
                    selected={selectedProfile?.id === profile.id}
                    onPress={() => setSelectedId(profile.id)}
                  />
                ))}
              </ScrollView>

              {/* Pinned outside the scroller so it's always visible */}
              <View
                style={[
                  styles.stripDivider,
                  { backgroundColor: theme.backgroundForeground },
                ]}
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="New occasion"
                accessibilityState={{ expanded: adding }}
                onPress={() => setAdding((v) => !v)}
                style={({ pressed }) => [
                  styles.chip,
                  styles.chipRow,
                  styles.newButton,
                  {
                    borderColor: theme.selection,
                    backgroundColor: adding
                      ? `${theme.selection}1A`
                      : theme.background,
                  },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons
                  name={adding ? "close" : "add"}
                  size={16}
                  color={theme.selection}
                />
                <ThemedText type="small" style={{ color: theme.selection }}>
                  New
                </ThemedText>
              </Pressable>
            </View>
          </View>

          {adding ? (
            <ThemedView
              type="backgroundCard"
              style={[styles.panel, styles.shadow]}
            >
              <ThemedText type="smallBold">New occasion</ThemedText>

              <View style={styles.createRow}>
                <TextInput
                  accessibilityLabel="New occasion name"
                  autoFocus
                  onChangeText={setNewName}
                  onSubmitEditing={() => void createProfile()}
                  placeholder="Name your occasion"
                  placeholderTextColor={theme.textSecondary}
                  returnKeyType="done"
                  style={[
                    styles.input,
                    {
                      borderColor: theme.backgroundForeground,
                      color: theme.text,
                    },
                  ]}
                  value={newName}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Create occasion"
                  disabled={!newName.trim()}
                  onPress={() => void createProfile()}
                  style={({ pressed }) => [
                    styles.createButton,
                    {
                      backgroundColor: newName.trim()
                        ? theme.primary
                        : theme.backgroundForeground,
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <ThemedText
                    type="smallBold"
                    themeColor={
                      newName.trim() ? "primaryText" : "textSecondary"
                    }
                  >
                    Add
                  </ThemedText>
                </Pressable>
              </View>

              {suggestions.length > 0 ? (
                <View style={styles.suggestionBlock}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Or tap one to add it
                  </ThemedText>
                  <ScrollView
                    horizontal
                    keyboardShouldPersistTaps="handled"
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.suggestionRow}
                  >
                    {suggestions.map((name) => (
                      <Pressable
                        key={name}
                        accessibilityRole="button"
                        accessibilityLabel={`Add ${name}`}
                        onPress={() => void createProfile(name)}
                        style={({ pressed }) => [
                          styles.chip,
                          styles.chipRow,
                          { borderColor: theme.backgroundForeground },
                          pressed && styles.pressed,
                        ]}
                      >
                        <Ionicons
                          name="add"
                          size={14}
                          color={theme.textSecondary}
                        />
                        <ThemedText type="small">{name}</ThemedText>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              ) : null}

              {selectedProfile ? (
                <>
                  <Divider />
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: copyCurrent }}
                    onPress={() => setCopyCurrent((v) => !v)}
                    style={({ pressed }) => [
                      styles.copyRow,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name={copyCurrent ? "checkbox" : "square-outline"}
                      size={20}
                      color={
                        copyCurrent ? theme.selection : theme.textSecondary
                      }
                    />
                    <ThemedText type="small">
                      {`Start with ${selectedProfile.name}'s settings`}
                    </ThemedText>
                  </Pressable>
                </>
              ) : null}
            </ThemedView>
          ) : null}

          {loading ? (
            <ThemedView
              accessibilityLabel="Loading style preferences"
              accessibilityState={{ busy: true }}
              type="backgroundCard"
              style={styles.panel}
            >
              <ThemedText themeColor="textSecondary">
                Loading your preferences…
              </ThemedText>
            </ThemedView>
          ) : loadError ? (
            <ThemedView
              type="backgroundCard"
              style={[styles.panel, styles.shadow]}
            >
              <ThemedText type="smallBold">
                Your preferences aren’t available
              </ThemedText>
              <ThemedText themeColor="textSecondary">{loadError}</ThemedText>
              <Pressable
                accessibilityRole="button"
                onPress={() => void reload()}
                style={({ pressed }) => [
                  styles.outlineButton,
                  { borderColor: theme.border },
                  pressed && styles.pressed,
                ]}
              >
                <ThemedText type="smallBold" themeColor="text">
                  Try again
                </ThemedText>
              </Pressable>
            </ThemedView>
          ) : selectedProfile ? (
            <>
              {/* Editing card */}
              <ThemedView
                type="backgroundCard"
                style={[styles.panel, styles.shadow]}
              >
                <View style={styles.panelHeader}>
                  <View style={styles.panelTitle}>
                    <ThemedText type="smallBold">Profile settings</ThemedText>
                    <View style={styles.savedRow}>
                      <Ionicons
                        name="checkmark-circle"
                        size={14}
                        color={theme.textSecondary}
                      />
                      <ThemedText type="small" themeColor="textSecondary">
                        Saved on this device
                      </ThemedText>
                    </View>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      isPreset ? "Reset to defaults" : "Delete occasion"
                    }
                    onPress={() => void resetSelected()}
                    style={({ pressed }) => [
                      styles.smallButton,
                      {
                        borderColor: isPreset
                          ? theme.backgroundForeground
                          : DANGER,
                      },
                      pressed && styles.pressed,
                    ]}
                  >
                    <Ionicons
                      name={isPreset ? "refresh" : "trash-outline"}
                      size={14}
                      color={isPreset ? theme.textSecondary : DANGER}
                    />
                    <ThemedText
                      type="small"
                      style={{
                        color: isPreset ? theme.textSecondary : DANGER,
                      }}
                    >
                      {isPreset ? "Reset" : "Delete"}
                    </ThemedText>
                  </Pressable>
                </View>

                <View style={styles.field}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Name
                  </ThemedText>
                  <TextInput
                    accessibilityLabel="Occasion name"
                    defaultValue={selectedProfile.name}
                    key={selectedProfile.id}
                    onEndEditing={(event) => {
                      const name = event.nativeEvent.text.trim();
                      if (name && name !== selectedProfile.name) {
                        void updateSelected({ name });
                      }
                    }}
                    placeholder="Occasion name"
                    placeholderTextColor={theme.textSecondary}
                    style={[
                      styles.input,
                      {
                        borderColor: theme.backgroundForeground,
                        color: theme.text,
                      },
                    ]}
                  />
                </View>

                <Divider />

                <View style={styles.switchRow}>
                  <View style={styles.panelTitle}>
                    <ThemedText type="smallBold">Strict matching</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      Only use your selected style and formality tags.
                    </ThemedText>
                  </View>
                  <Switch
                    accessibilityLabel="Strict matching"
                    onValueChange={(strict) => void updateSelected({ strict })}
                    trackColor={{ true: theme.primary }}
                    value={selectedProfile.strict ?? false}
                  />
                </View>
              </ThemedView>

              {/* Preferences */}
              <ThemedView
                type="backgroundCard"
                style={[styles.panel, styles.shadow]}
              >
                <ThemedText type="smallBold">Preferred styles</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {selectedProfile.preferredStyles.length === 0
                    ? "None selected, so any style is fine. Pick a few for stronger matches."
                    : "Outfit scoring will favor these styles."}
                </ThemedText>
                <View style={styles.chipList}>
                  {STYLES.map((style) => (
                    <SelectChip
                      key={style}
                      label={displayLabel(style)}
                      selected={selectedProfile.preferredStyles.includes(style)}
                      onPress={() => toggleStyle(style)}
                    />
                  ))}
                </View>

                <Divider />

                <ThemedText type="smallBold">Preferred formality</ThemedText>
                <View style={styles.chipList}>
                  {FORMALITIES.map((formality) => (
                    <SelectChip
                      key={formality}
                      label={displayLabel(formality)}
                      selected={selectedProfile.preferredFormalities.includes(
                        formality,
                      )}
                      onPress={() => toggleFormality(formality)}
                    />
                  ))}
                </View>
              </ThemedView>

              {/* Avoid garment types: collapsed unless something is set */}
              <ThemedView
                type="backgroundCard"
                style={[styles.panel, styles.shadow]}
              >
                <CollapsibleSection
                  key={`types-${selectedProfile.id}`}
                  title="Avoid garment types"
                  count={bannedTypeCount}
                  defaultOpen={bannedTypeCount > 0}
                >
                  {closetLoading ? (
                    <ThemedText type="small" themeColor="textSecondary">
                      Loading garment types…
                    </ThemedText>
                  ) : closetError ? (
                    <View style={styles.closetError}>
                      <ThemedText type="small" themeColor="textSecondary">
                        Garment types couldn’t be loaded.
                      </ThemedText>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => void reloadCloset()}
                        style={({ pressed }) => pressed && styles.pressed}
                      >
                        <ThemedText type="smallBold" themeColor="text">
                          Try again
                        </ThemedText>
                      </Pressable>
                    </View>
                  ) : availableGarmentTypes.length === 0 ? (
                    <ThemedText type="small" themeColor="textSecondary">
                      Add clothing to your closet to choose garment types to
                      avoid.
                    </ThemedText>
                  ) : (
                    <View style={styles.sectionBody}>
                      <ThemedText type="small" themeColor="textSecondary">
                        Choose types from the clothing currently in your closet.
                      </ThemedText>
                      <View style={styles.chipList}>
                        {availableGarmentTypes.map((subCategory) => (
                          <SelectChip
                            key={subCategory}
                            variant="avoid"
                            label={displayLabel(subCategory)}
                            selected={selectedProfile.bannedSubCategories.includes(
                              subCategory,
                            )}
                            onPress={() => toggleSubCategory(subCategory)}
                          />
                        ))}
                      </View>
                    </View>
                  )}
                </CollapsibleSection>
              </ThemedView>

              {/* Avoid closet items: collapsed unless something is set */}
              <ThemedView
                type="backgroundCard"
                style={[styles.panel, styles.shadow]}
              >
                <CollapsibleSection
                  key={`items-${selectedProfile.id}`}
                  title="Avoid closet items"
                  count={bannedItemCount}
                  defaultOpen={bannedItemCount > 0}
                >
                  {closetLoading ? (
                    <ThemedText type="small" themeColor="textSecondary">
                      Loading closet items…
                    </ThemedText>
                  ) : closetError ? (
                    <ThemedText type="small" themeColor="textSecondary">
                      Closet items couldn’t be loaded. Try again after
                      reconnecting.
                    </ThemedText>
                  ) : items.length === 0 ? (
                    <ThemedText type="small" themeColor="textSecondary">
                      Add items to your closet to exclude specific pieces.
                    </ThemedText>
                  ) : (
                    <View style={styles.sectionBody}>
                      <ThemedText type="small" themeColor="textSecondary">
                        Choose specific pieces that should never appear for this
                        occasion.
                      </ThemedText>
                      <View style={styles.itemList}>
                        {items.map((item) => {
                          const selected = (
                            selectedProfile.bannedItemIds ?? []
                          ).includes(item.id);
                          return (
                            <Pressable
                              key={item.id}
                              accessibilityRole="checkbox"
                              accessibilityState={{ checked: selected }}
                              accessibilityLabel={`${item.name}${selected ? ", avoided" : ""}`}
                              onPress={() => toggleItem(item.id)}
                              style={({ pressed }) => [
                                styles.itemRow,
                                {
                                  borderColor: selected
                                    ? DANGER
                                    : theme.backgroundForeground,
                                  backgroundColor: selected
                                    ? `${DANGER}1A`
                                    : "transparent",
                                },
                                pressed && styles.pressed,
                              ]}
                            >
                              <View style={styles.itemText}>
                                <ThemedText
                                  type="smallBold"
                                  style={
                                    selected
                                      ? {
                                          color: DANGER,
                                          textDecorationLine: "line-through",
                                        }
                                      : undefined
                                  }
                                >
                                  {item.name}
                                </ThemedText>
                                <ThemedText
                                  type="small"
                                  themeColor="textSecondary"
                                >
                                  {displayLabel(item.subCategory)}
                                </ThemedText>
                              </View>
                              <Ionicons
                                name={selected ? "ban" : "ellipse-outline"}
                                size={22}
                                color={selected ? DANGER : theme.textSecondary}
                              />
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  )}
                </CollapsibleSection>
              </ThemedView>
            </>
          ) : null}
          {saveError ? (
            <ThemedText type="small" themeColor="textSecondary">
              {saveError}
            </ThemedText>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  content: {
    padding: Spacing.four,
    paddingBottom: 130,
    gap: Spacing.three,
  },
  header: { gap: Spacing.one },
  title: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  // Sticky occasion strip
  strip: {
    marginHorizontal: -Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    gap: Spacing.two,
  },
  stripRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
  },
  stripScroll: { flex: 1 },
  stripContent: {
    gap: Spacing.two,
    paddingRight: Spacing.two,
  },
  newButton: { borderStyle: "dashed" },
  panel: {
    padding: Spacing.three,
    borderRadius: 22,
    gap: Spacing.two,
  },
  panelHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  panelTitle: { flex: 1, gap: 2 },
  savedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  smallButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  field: { gap: 6 },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: Spacing.one,
  },
  sectionBody: { gap: Spacing.two },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  countBadge: {
    minWidth: 20,
    height: 20,
    paddingHorizontal: 6,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  countText: { color: "#FFFFFF", fontSize: 12, lineHeight: 16 },
  chipList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  itemList: { gap: Spacing.two },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: Spacing.three,
  },
  itemText: { flex: 1, gap: 2 },
  closetError: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 20,
  },
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  createRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  suggestionBlock: { gap: Spacing.two },
  suggestionRow: { gap: Spacing.two, paddingRight: Spacing.two },
  stripDivider: { width: StyleSheet.hairlineWidth, height: 28 },
  copyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    paddingVertical: 4,
  },
  input: {
    flex: 1,
    minHeight: 46,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
  },
  createButton: {
    minHeight: 44,
    paddingHorizontal: Spacing.three,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
  },
  outlineButton: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderRadius: 24,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  shadow: {
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  pressed: { opacity: 0.72 },
});
