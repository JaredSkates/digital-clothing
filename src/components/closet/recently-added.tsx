import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useMemo, type ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";

import { Skeleton } from "@/components/ui/skeleton";
import { ThemedText } from "@/components/ui/themed-text";
import { ThemedView } from "@/components/ui/themed-view";
import { Spacing } from "@/constants/theme";
import type { ClosetItemType } from "@/types";

type Props = {
  items: ClosetItemType[];
  loading?: boolean;
  error?: string | null;
  limit?: number;
};

const CARD_WIDTH = 168;
const CARD_GAP = 10;

// Reads a timestamp if the item has one. Adjust the field names to match
// your closet items (for example the one your API or database returns).
function getAddedTime(item: ClosetItemType): number | null {
  const record = item as { createdAt?: unknown; addedAt?: unknown };
  const raw = record.createdAt ?? record.addedAt;
  if (typeof raw !== "string" && typeof raw !== "number") return null;

  const time = new Date(raw).getTime();
  return Number.isNaN(time) ? null : time;
}

// Newest first. Without timestamps, the end of the list counts as newest.
function getRecentItems(items: ClosetItemType[], limit: number) {
  const hasTimes = items.some((item) => getAddedTime(item) !== null);

  const ordered = hasTimes
    ? [...items].sort((a, b) => (getAddedTime(b) ?? 0) - (getAddedTime(a) ?? 0))
    : [...items];

  return ordered.slice(0, limit);
}

function RecentCard({
  item,
  onPress,
}: {
  item: ClosetItemType;
  onPress: () => void;
}) {
  const details = [
    item.fit,
    item.silhouette,
    item.materials?.filter((material) => material !== "other").join(", "),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`View ${item.name} in your closet`}
      style={({ pressed }) => pressed && styles.pressed}
    >
      <ThemedView type="backgroundCard" style={[styles.card, styles.shadow]}>
        <Image
          source={{ uri: item.imgUri }}
          style={styles.preview}
          contentFit="cover"
          transition={150}
        />
        <View style={styles.cardText}>
          <ThemedText type="smallBold" numberOfLines={1}>
            {item.name}
          </ThemedText>
          {details ? (
            <ThemedText
              type="small"
              themeColor="textSecondary"
              numberOfLines={1}
            >
              {details}
            </ThemedText>
          ) : null}
        </View>
      </ThemedView>
    </Pressable>
  );
}

function MessageCard({ title, message }: { title: string; message: string }) {
  return (
    <ThemedView
      type="backgroundCard"
      style={[styles.messageCard, styles.shadow]}
    >
      <ThemedText type="smallBold">{title}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {message}
      </ThemedText>
    </ThemedView>
  );
}

// The section always renders, so it still explains itself when the closet is
// empty, loading, or can't be reached.
export default function RecentlyAdded({
  items,
  loading = false,
  error = null,
  limit = 8,
}: Props) {
  const router = useRouter();
  const recent = useMemo(() => getRecentItems(items, limit), [items, limit]);

  let body: ReactNode;

  if (loading) {
    body = (
      <View
        accessibilityLabel="Loading recently added items"
        accessibilityState={{ busy: true }}
        style={styles.skeletonRow}
      >
        <Skeleton style={styles.skeletonCard} />
        <Skeleton style={styles.skeletonCard} />
        <Skeleton style={styles.skeletonCard} />
      </View>
    );
  } else if (error) {
    body = (
      <ThemedText type="small" themeColor="textSecondary">
        Recently added pieces will appear here when your closet is available.
      </ThemedText>
    );
  } else if (recent.length === 0) {
    body = (
      <MessageCard
        title="No pieces yet"
        message="Clothes you add will show up here."
      />
    );
  } else {
    body = (
      <ScrollView
        horizontal
        decelerationRate="fast"
        disableIntervalMomentum
        snapToAlignment="start"
        snapToInterval={CARD_WIDTH + CARD_GAP}
        showsHorizontalScrollIndicator={false}
        style={styles.scroll}
        contentContainerStyle={styles.list}
      >
        {recent.map((item) => (
          <RecentCard
            key={item.id}
            item={item}
            onPress={() =>
              router.push({
                pathname: "/item/[id]",
                params: { id: item.id },
              })
            }
          />
        ))}
      </ScrollView>
    );
  }

  return (
    <View style={styles.section}>
      <ThemedText style={styles.title}>Recently added</ThemedText>
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.two },
  title: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "700",
  },
  // Runs edge to edge inside the screen's horizontal padding.
  scroll: {
    marginHorizontal: -Spacing.four,
    marginVertical: -10,
    flexGrow: 0,
  },
  list: {
    gap: CARD_GAP,
    paddingHorizontal: Spacing.four,
    paddingVertical: 16,
  },
  card: {
    width: CARD_WIDTH,
    borderRadius: 20,
    padding: 8,
    gap: Spacing.two,
  },
  shadow: {
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 1,
  },
  preview: {
    width: "100%",
    aspectRatio: 1,
    borderRadius: 14,
    overflow: "hidden",
  },
  messageCard: {
    borderRadius: 20,
    padding: Spacing.three,
    gap: Spacing.one,
  },
  // Two cards and a peek of the third, matching the loaded row.
  skeletonRow: {
    flexDirection: "row",
    gap: CARD_GAP,
    marginHorizontal: -Spacing.four,
    paddingHorizontal: Spacing.four,
    overflow: "hidden",
  },
  skeletonCard: {
    width: CARD_WIDTH,
    height: 218,
    borderRadius: 20,
    flexShrink: 0,
  },
  cardText: {
    paddingHorizontal: 4,
    paddingBottom: 4,
  },
  pressed: { opacity: 0.8 },
});
