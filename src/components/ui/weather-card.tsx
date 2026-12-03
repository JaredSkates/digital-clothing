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
          style={styles.skeleton}
        >
          <Skeleton
            color="rgba(255,255,255,0.28)"
            style={styles.skeletonLine}
          />
          <View style={styles.skeletonContent}>
            <Skeleton
              color="rgba(255,255,255,0.38)"
              style={styles.skeletonTemperature}
            />
            <Skeleton
              color="rgba(255,255,255,0.28)"
              style={styles.skeletonLine}
            />
          </View>
        </View>
      ) : (
        <>
          <Text style={[styles.locationText, { color: textColor }]}>
            {dash(weather?.locationName)}
          </Text>
          <View style={styles.contentRow}>
            <View style={styles.leftSide}>
              <Icon color={iconColor} />
              <Text style={[styles.tempText, { color: textColor }]}>
                {temp(weather?.temp)}
              </Text>
              <Text style={[styles.text, { color: subTextColor }]}>
                {capitalize(weather?.description)}
              </Text>
            </View>
            <View style={styles.rightSide}>
              <Text style={[styles.text, { color: subTextColor }]}>
                High: {temp(weather?.high)}
              </Text>
              <Text style={[styles.text, { color: subTextColor }]}>
                Low: {temp(weather?.low)}
              </Text>
            </View>
          </View>
        </>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
    gap: 8,
    padding: 16,
    marginVertical: 10,
    borderRadius: 15,
    overflow: "hidden",
  },
  skeleton: {
    gap: 12,
  },
  skeletonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  skeletonLine: {
    width: "42%",
    height: 14,
  },
  skeletonTemperature: {
    width: 72,
    height: 36,
    borderRadius: 18,
  },
  locationText: {
    fontWeight: "bold",
    fontSize: 14,
  },
  contentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  leftSide: {
    flex: 2,
    justifyContent: "flex-start",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },
  rightSide: {
    flex: 1,
    justifyContent: "flex-start",
    alignItems: "center",
    flexDirection: "column",
    gap: 5,
  },
  text: {
    fontWeight: "bold",
  },
  tempText: {
    fontWeight: "bold",
    fontSize: 30,
  },
});
