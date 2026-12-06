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
import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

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

export default function StyleScreen() {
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

  const createProfile = async () => {
    const name = newName.trim();
    if (!name) return;
    const profile: OccasionProfile = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      strict: false,
      bannedSubCategories: [],
      bannedItemIds: [],
      preferredFormalities: [],
      preferredStyles: [],
    };
    if (await save([...profiles, profile])) {
      setSelectedId(profile.id);
      setNewName("");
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

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <ThemedText type="small" themeColor="textSecondary">
              MAKE IT YOURS
            </ThemedText>
            <ThemedText style={styles.title}>Style</ThemedText>
            <ThemedText themeColor="textSecondary">
              Set the rules and preferences for each occasion.
            </ThemedText>
          </View>

          <ThemedView
            type="backgroundCard"
            style={[styles.panel, styles.shadow]}
          >
            <ThemedText type="smallBold">Your occasions</ThemedText>
            <View style={styles.chipList}>
              {profiles.map((profile) => (
                <ChoiceChip
                  key={profile.id}
                  label={profile.name}
                  selected={selectedProfile?.id === profile.id}
                  onPress={() => setSelectedId(profile.id)}
                />
              ))}
            </View>
            <View style={styles.createRow}>
              <TextInput
                accessibilityLabel="New occasion name"
                onChangeText={setNewName}
                onSubmitEditing={() => void createProfile()}
                placeholder="Add an occasion"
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
          </ThemedView>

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
              <ThemedView
                type="backgroundCard"
                style={[styles.panel, styles.shadow]}
              >
                <View style={styles.panelHeader}>
                  <View style={styles.panelTitle}>
                    <ThemedText type="smallBold">
                      {selectedProfile.name}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      Saved on this device
                    </ThemedText>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void resetSelected()}
                    style={({ pressed }) => pressed && styles.pressed}
                  >
                    <ThemedText type="smallBold" themeColor="text">
                      {defaultsById.has(selectedProfile.id)
                        ? "Reset"
                        : "Delete"}
                    </ThemedText>
                  </Pressable>
                </View>

                <TextInput
                  accessibilityLabel="Occasion name"
                  defaultValue={selectedProfile.name}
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

              <ThemedView
                type="backgroundCard"
                style={[styles.panel, styles.shadow]}
              >
                <ThemedText type="smallBold">Preferred styles</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Outfit scoring will favor these styles.
                </ThemedText>
                <View style={styles.chipList}>
                  {STYLES.map((style) => (
                    <ChoiceChip
                      key={style}
                      label={displayLabel(style)}
                      selected={selectedProfile.preferredStyles.includes(style)}
                      onPress={() => toggleStyle(style)}
                    />
                  ))}
                </View>

                <ThemedText type="smallBold">Preferred formality</ThemedText>
                <View style={styles.chipList}>
                  {FORMALITIES.map((formality) => (
                    <ChoiceChip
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

              <ThemedView
                type="backgroundCard"
                style={[styles.panel, styles.shadow]}
              >
                <ThemedText type="smallBold">Avoid garment types</ThemedText>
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
                  <ThemedText type="small" themeColor="text">
                    Add clothing to your closet to choose garment types to
                    avoid.
                  </ThemedText>
                ) : (
                  <View>
                    <ThemedText type="small" themeColor="textSecondary">
                      Choose types from the clothing currently in your closet.
                    </ThemedText>
                    <View style={styles.chipList}>
                      {availableGarmentTypes.map((subCategory) => (
                        <ChoiceChip
                          key={subCategory}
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
              </ThemedView>

              <ThemedView
                type="backgroundCard"
                style={[styles.panel, styles.shadow]}
              >
                <ThemedText type="smallBold">Avoid closet items</ThemedText>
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
                  <ThemedText type="small" themeColor="text">
                    Add items to your closet to exclude specific pieces.
                  </ThemedText>
                ) : (
                  <View>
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
                          <ChoiceChip
                            key={item.id}
                            label={item.name}
                            selected={selected}
                            onPress={() => toggleItem(item.id)}
                          />
                        );
                      })}
                    </View>
                  </View>
                )}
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
  chipList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.two,
  },
  itemList: { gap: Spacing.two },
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
  createRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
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
