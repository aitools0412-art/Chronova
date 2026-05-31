export interface Alarm {
  id: string;
  time: string; // "HH:MM" 24h format internally for easy calculations
  label: string;
  repeats: string[]; // ["Mon", "Tue", etc.]
  active: boolean;
}

export interface CityTime {
  name: string;
  timezone: string; // e.g. "America/Los_Angeles"
  offsetLabel: string; // e.g. "+8HRS" or "+0HRS" relative to Cupertino/Primary
  flag?: string;
  country: string;
}

export type ThemeMode = "light" | "dark";

export interface Settings {
  theme: ThemeMode;
  automaticTheme: boolean;
  is24Hour: boolean;
  snoozeDuration: number; // in minutes
  gradualVolume: boolean;
  primaryCity: string; // name of primary city
  mapStyle: "Standard" | "Satellite" | "Hybrid";
}
