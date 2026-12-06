import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { ThemedText } from "@/components/ui/themed-text";
import { Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import type { OccasionProfile, ScoredOutfit } from "@/types";
import { PickCard, type Slot } from "./recommendation-card";
import { getOutfitSignature } from "./recommendation-utils";

// Keep the shadow's full blur inside the paged ScrollView viewport.
const SHADOW_BLEED = { x: 24, top: 16, bottom: 24 };

export default function OutfitCarousel({
  recommendations,
  occasion,
  onWear,
  onTryOn,
  onEditSlot,
}: {
  recommendations: ScoredOutfit[];
  occasion: OccasionProfile;
  onWear?: (candidate: ScoredOutfit) => void;
  onTryOn?: (candidate: ScoredOutfit) => void;
  onEditSlot?: (slot: Slot) => void;
}) {
  const theme = useTheme();
  const [pageWidth, setPageWidth] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  // Only one "Why this pick" panel is open at a time, and it closes on swipe
  // so the tallest page never keeps the whole carousel stretched.
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  // Natural height of each page. A horizontal ScrollView keeps the height of
  // its tallest page (and doesn't shrink when content collapses), which left
  // the dots/counter stranded. Sizing it to the active page fixes that.
  // Note: no LayoutAnimation here. With the New Architecture it can swallow
  // the onLayout event for the collapse, leaving this height stale.
  const [pageHeights, setPageHeights] = useState<Record<number, number>>({});
  const activeHeight = pageHeights[activeIndex];

  // With `pagingEnabled`, momentum-end fires once the page has settled,
  // so the offset is final (drag-end can report a mid-swipe offset).
  const updateIndex = (offsetX: number) => {
    if (pageWidth <= 0) return;
    const index = Math.max(
      0,
      Math.min(Math.round(offsetX / pageWidth), recommendations.length - 1),
    );
    if (index === activeIndex) return;

    setExpandedIndex(null);
    setActiveIndex(index);
  };

  return (
    <View
      style={carouselStyles.carouselContainer}
      onLayout={(event) => setPageWidth(event.nativeEvent.layout.width)}
    >
      {pageWidth > 0 ? (
        <ScrollView
          accessibilityLabel={`Top ${recommendations.length} outfit recommendations. Swipe to browse.`}
          horizontal
          pagingEnabled
          decelerationRate="fast"
          directionalLockEnabled
          nestedScrollEnabled
          bounces={false}
          showsHorizontalScrollIndicator={false}
          style={[
            carouselStyles.carouselScroll,
            activeHeight ? { height: activeHeight } : null,
          ]}
          contentContainerStyle={carouselStyles.carouselContent}
          onMomentumScrollEnd={(event) =>
            updateIndex(event.nativeEvent.contentOffset.x)
          }
        >
          {recommendations.map((candidate, index) => (
            <View
              key={getOutfitSignature(candidate)}
              style={[carouselStyles.carouselPage, { width: pageWidth }]}
              onLayout={(event) => {
                const { height } = event.nativeEvent.layout;
                setPageHeights((prev) =>
                  prev[index] === height ? prev : { ...prev, [index]: height },
                );
              }}
            >
              <PickCard
                candidate={candidate}
                index={index}
                occasion={occasion}
                whyExpanded={expandedIndex === index}
                onToggleWhy={() =>
                  setExpandedIndex((open) => (open === index ? null : index))
                }
                onWear={onWear ? () => onWear(candidate) : undefined}
                onTryOn={onTryOn ? () => onTryOn(candidate) : undefined}
                onEditSlot={onEditSlot}
              />
            </View>
          ))}
        </ScrollView>
      ) : null}

      {recommendations.length > 1 ? (
        <View style={carouselStyles.carouselFooter}>
          <View style={carouselStyles.carouselDots} accessibilityElementsHidden>
            {recommendations.map((candidate, index) => {
              const isActive = index === activeIndex;
              return (
                <View
                  key={getOutfitSignature(candidate)}
                  style={[
                    carouselStyles.carouselDot,
                    isActive && carouselStyles.carouselDotActive,
                    {
                      backgroundColor: isActive
                        ? theme.primary
                        : theme.backgroundForeground,
                    },
                  ]}
                />
              );
            })}
          </View>
          <ThemedText type="small" themeColor="textSecondary">
            {activeIndex + 1} / {recommendations.length}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );
}

// --------------------------------------------------
const carouselStyles = StyleSheet.create({
  // Carousel
  carouselContainer: {
    alignSelf: "stretch",
    marginHorizontal: -SHADOW_BLEED.x,
    marginTop: -SHADOW_BLEED.top,
    gap: Spacing.two,
  },
  carouselScroll: {
    flexGrow: 0,
    marginBottom: -SHADOW_BLEED.bottom,
  },
  carouselContent: {
    alignItems: "flex-start",
  },
  carouselPage: {
    alignItems: "stretch",
    paddingHorizontal: SHADOW_BLEED.x,
    paddingTop: SHADOW_BLEED.top,
    paddingBottom: SHADOW_BLEED.bottom,
  },
  carouselFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  carouselDots: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  carouselDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  carouselDotActive: {
    width: 16,
  },
});
