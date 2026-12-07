import { Skeleton } from "@/components/ui/skeleton";
import { WeatherReport } from "@/types/weather";
import { getWeatherBg } from "@/utils/weather-ui";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";

type WeatherProps = {
  weather: WeatherReport | null;
  loading: boolean;
};

export default function WeatherCard({ weather, loading }: WeatherProps) {
  const dash = (value?: string | number) => value || "-";
  const capitalize = (value?: string) =>
    value ? value.charAt(0).toLocaleUpperCase() + value.slice(1) : "-";
  const temp = (value?: string | number) =>
    value == null ? "-" : `${Math.round(Number(value))}°`;
  const { Icon, gradient, overlay, iconColor, textColor, subTextColor } =
    getWeatherBg(weather?.id, weather?.timeOfDay);

  return (
    <LinearGradient colors={gradient} style={styles.container}>
      <View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: overlay, borderRadius: 15 },
        ]}
      />
      {loading ? (
        <View
          accessibilityLabel="Loading weather"
          accessibilityState={{ busy: true }}
          style={styles.contentRow}
        >
          <View style={styles.skeletonLocation}>
            <Skeleton
              color="rgba(255,255,255,0.28)"
              style={styles.skeletonLine}
            />
            <Skeleton
              color="rgba(255,255,255,0.28)"
              style={styles.skeletonDescription}
            />
          </View>
          <Skeleton
            color="rgba(255,255,255,0.38)"
            style={styles.skeletonTemperature}
          />
          <View style={styles.skeletonRange}>
            <Skeleton color="rgba(255,255,255,0.28)" style={styles.rangeLine} />
            <Skeleton color="rgba(255,255,255,0.28)" style={styles.rangeLine} />
          </View>
        </View>
      ) : (
        <View style={styles.contentRow}>
          <View style={styles.leftSide}>
            <Text style={[styles.locationText, { color: textColor }]}>
              {dash(weather?.locationName)}
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.text, { color: subTextColor }]}
            >
              {capitalize(weather?.description)}
            </Text>
          </View>
          <View style={styles.currentSide}>
            <Icon color={iconColor} />
            <Text style={[styles.tempText, { color: textColor }]}>
              {temp(weather?.temp)}
            </Text>
          </View>
          <View style={styles.rightSide}>
            <Text style={[styles.text, { color: subTextColor }]}>
              H {temp(weather?.high)}
            </Text>
            <Text style={[styles.text, { color: subTextColor }]}>
              L {temp(weather?.low)}
            </Text>
          </View>
        </View>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 15,
    overflow: "hidden",
  },
  skeletonLocation: {
    flex: 1,
    gap: 8,
  },
  skeletonLine: {
    width: "75%",
    height: 12,
  },
  skeletonDescription: {
    width: "55%",
    height: 10,
  },
  skeletonTemperature: {
    width: 55,
    height: 28,
    borderRadius: 14,
  },
  skeletonRange: {
    gap: 6,
  },
  rangeLine: {
    width: 38,
    height: 10,
  },
  locationText: {
    fontWeight: "bold",
    fontSize: 13,
  },
  contentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  leftSide: {
    flex: 1,
    gap: 3,
    overflow: "hidden",
  },
  currentSide: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  rightSide: {
    alignItems: "flex-end",
    gap: 3,
  },
  text: {
    fontWeight: "bold",
    fontSize: 11,
  },
  tempText: {
    fontWeight: "bold",
    fontSize: 24,
  },
});
