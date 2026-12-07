import { LucideIcon } from "lucide-react-native";

export type WeatherReport = {
  id?: number;
  temp: number;
  feelsLike: number;
  description: string;
  high: number;
  low: number;
  precipitationMode: string;
  rainVolume: number;
  snowVolume: number;
  humidity: number;
  windSpeed: number;
  cloudiness: number;
  timeOfDay: "day" | "night";
  locationName: string;
};

export type WeatherProtectionResult = {
  score: number; // the old return value; use this for overall ranking
  warmth: number;
  rain: number;
  wind: number;
  weights: { warmth: number; rain: number; wind: number };
  penalty: number; // multiplier from getWeatherPenaltyMultiplier
  feelsLike: number;
  windSpeed: number;
  precipitation: { kind: "rain" | "snow"; volume: number };
};

export type ForecastDetails = Omit<WeatherReport, "locationName">;

export interface WeatherTheme {
  Icon: LucideIcon;
  gradient: GradientColors;
  overlay: string;
  iconColor: string;
  textColor: string;
  subTextColor: string;
}

type GradientColors = readonly [string, string, ...string[]];
