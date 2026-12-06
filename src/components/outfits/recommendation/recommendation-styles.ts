import { StyleSheet } from "react-native";

import { Spacing } from "@/constants/theme";

export const GRID_GAP = 10;

export const styles = StyleSheet.create({
  // Card
  card: {
    borderRadius: 32,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
    gap: Spacing.three,
  },
  shadow: {
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  pressed: {
    opacity: 0.85,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
  },
  cardTitleRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.three,
  },
  cardTitle: {
    fontWeight: "600",
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  ring: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButton: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  scoreBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  scoreBadgeText: {
    fontSize: 12,
  },

  // Grid + tiles
  grid: {
    gap: GRID_GAP,
  },
  gridRow: {
    flexDirection: "row",
    gap: GRID_GAP,
  },
  gridStack: {
    flex: 1,
    gap: GRID_GAP,
  },
  tile: {
    flex: 1,
    minWidth: 0,
    justifyContent: "space-between",
    minHeight: 96,
    gap: 6,
    borderRadius: 20,
    padding: 12,
    overflow: "hidden",
  },
  tileCompact: {
    padding: 10,
    borderRadius: 16,
  },
  tileCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptySlot: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
  },
  // Absolutely positioned so the photo's own pixel size can't influence the
  // tile's width or height (it was widening the Bottom tile).
  tileImage: {
    ...StyleSheet.absoluteFill,
  },

  // Why panel
  whyPanel: {
    borderRadius: 18,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden",
  },
  whyHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: 12,
  },
  whyHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.two,
    flex: 1,
  },
  whyTitle: {
    fontSize: 15,
  },
  aboutValueBlock: { flex: 1, alignItems: "flex-end", gap: 2 },
  aboutNote: { textAlign: "right" },
  whyContent: {
    paddingHorizontal: Spacing.three,
    paddingBottom: Spacing.three,
    gap: Spacing.three,
  },
  whySection: {
    gap: Spacing.two,
  },
  sectionHeader: {
    gap: 2,
    paddingBottom: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sectionLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
  },
  chipGroup: {
    gap: 6,
    paddingVertical: 2,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  aboutRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    gap: Spacing.two,
  },
  aboutValue: {
    fontSize: 14,
  },
  forecastBlock: {
    gap: 6,
    paddingTop: 2,
  },
  levelDots: { flexDirection: "row", alignItems: "center", gap: 4 },
  levelDot: { width: 8, height: 8, borderRadius: 4 },
  forecastRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  forecastRowText: { flex: 1, gap: 2 },
  forecastTitle: {
    fontSize: 14,
  },
  // Actions
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  actionButton: {
    height: 58,
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  actionButtonFill: {
    flex: 1,
  },
  actionButtonCompact: {
    paddingHorizontal: 20,
  },
  buttonText: {
    fontSize: 16,
  },

  // Empty
  emptyPickCard: {
    minHeight: 300,
  },
  emptyContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.two,
    paddingVertical: Spacing.three,
  },
  emptyMessage: {
    textAlign: "center",
    maxWidth: 280,
  },

  // Skeletons
  skeletonScore: {
    width: 88,
    height: 24,
    borderRadius: 12,
  },
  skeletonTile: {
    flex: 1,
    minHeight: 96,
    borderRadius: 20,
  },
  skeletonWhy: {
    height: 48,
    borderRadius: 18,
  },
});
