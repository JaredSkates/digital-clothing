import { useMemo } from "react";

import type { ClosetItemType, OccasionProfile, ScoredOutfit } from "@/types";
import type { ForecastDetails } from "@/types/weather";
import { EmptyPickCard } from "./recommendation/recommendation-card";
import {
  RecommendationErrorCard,
  RecommendationLoadingCard,
} from "./recommendation/recommendation-card-states";
import OutfitCarousel from "./recommendation/recommendation-carousel";
import {
  getOutfitSignature,
  getTopRecommendations,
} from "./recommendation/recommendation-utils";

export type { Slot } from "./recommendation/recommendation-card";

export type OutfitRecommendationsProps = {
  closet: ClosetItemType[];
  occasion: OccasionProfile;
  weather?: ForecastDetails;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onWear?: (candidate: ScoredOutfit) => void;
  onTryOn?: (candidate: ScoredOutfit) => void;
};

export default function OutfitRecommendations({
  closet,
  occasion,
  weather,
  loading,
  error,
  onRetry,
  onWear,
  onTryOn,
}: OutfitRecommendationsProps) {
  const outfits = useMemo(
    () => getTopRecommendations(closet, occasion, weather),
    [closet, occasion, weather],
  );
  const carouselKey = useMemo(
    () => `${occasion.id}:${outfits.ranked.map(getOutfitSignature).join("|")}`,
    [occasion.id, outfits.ranked],
  );

  if (loading) return <RecommendationLoadingCard occasion={occasion} />;
  if (error) {
    return <RecommendationErrorCard occasion={occasion} onRetry={onRetry} />;
  }

  if (closet.length === 0) {
    return (
      <EmptyPickCard
        occasionName={occasion.name}
        title="Your closet is ready for its first piece"
        message="Add a few items and we’ll put together an outfit for you."
      />
    );
  }

  if (outfits.ranked.length === 0) {
    return (
      <EmptyPickCard
        occasionName={occasion.name}
        title="No outfit match just yet"
        message="Add a few more pieces to your closet and we’ll find a look for this occasion."
      />
    );
  }

  return (
    <OutfitCarousel
      key={carouselKey}
      recommendations={outfits.ranked}
      closet={outfits.closet}
      occasion={occasion}
      onWear={onWear}
      onTryOn={onTryOn}
    />
  );
}
