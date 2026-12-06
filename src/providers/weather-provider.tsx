import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import * as Location from "expo-location";

import { useWeather } from "@/hooks/use-weather";
import type { ForecastDetails } from "@/types/weather";

type WeatherState = {
  weather: ForecastDetails | null;
  locationName: string;
  loading: boolean;
  error: string | null;
};

type Coordinates = {
  latitude: number;
  longitude: number;
};

const WeatherContext = createContext<WeatherState | null>(null);

export function WeatherProvider({ children }: { children: ReactNode }) {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [locationName, setLocationName] = useState("");
  const [locationLoading, setLocationLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);
  const weatherState = useWeather(
    coordinates?.latitude,
    coordinates?.longitude,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          throw new Error("Location permission is needed to show local weather.");
        }

        const location = await Location.getCurrentPositionAsync({});
        const [place] = await Location.reverseGeocodeAsync(location.coords);
        if (cancelled) return;

        setCoordinates({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
        setLocationName(
          [place?.city, place?.region].filter(Boolean).join(", "),
        );
      } catch (error) {
        if (!cancelled) {
          setLocationError(
            error instanceof Error
              ? error.message
              : "Unable to determine your location.",
          );
        }
      } finally {
        if (!cancelled) setLocationLoading(false);
      }
    }

    void loadLocation();

    return () => {
      cancelled = true;
    };
  }, []);

  const contextValue: WeatherState = {
    weather: weatherState.weather,
    locationName,
    loading: locationLoading || weatherState.loading,
    error: locationError ?? weatherState.error,
  };

  return (
    <WeatherContext.Provider value={contextValue}>
      {children}
    </WeatherContext.Provider>
  );
}

export function useCurrentWeather(): WeatherState {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error("useCurrentWeather must be used inside WeatherProvider");
  }
  return context;
}
