import type { ForecastDay } from "./types";

export function mapWmoToIcon(code: number): string {
  if (code === 0) return "01d";
  if (code === 1) return "02d";
  if (code === 2) return "03d";
  if (code === 3) return "04d";
  if (code === 45 || code === 48) return "50d";
  if ((code >= 51 && code <= 57) || (code >= 80 && code <= 82)) return "09d";
  if (code >= 61 && code <= 65) return "10d";
  if (code === 66 || code === 67 || (code >= 71 && code <= 77) || code === 85 || code === 86) {
    return "13d";
  }
  if (code >= 95 && code <= 99) return "11d";
  return "03d";
}

interface OpenMeteoDailyResponse {
  daily?: {
    time?: string[];
    weather_code?: number[];
    temperature_2m_max?: number[];
    temperature_2m_min?: number[];
  };
}

export async function fetchForecast(lat: number, lon: number, days = 5): Promise<ForecastDay[]> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=${days + 1}`;
  const res = await fetch(url);
  if (!res.ok) return [];
  const data = (await res.json()) as OpenMeteoDailyResponse;
  const times = data.daily?.time ?? [];
  const codes = data.daily?.weather_code ?? [];
  const maxes = data.daily?.temperature_2m_max ?? [];
  const mins = data.daily?.temperature_2m_min ?? [];

  const result: ForecastDay[] = [];
  for (let i = 1; i < Math.min(times.length, days + 1); i++) {
    result.push({
      date: times[i],
      icon: mapWmoToIcon(codes[i] ?? 2),
      max: maxes[i] ?? 0,
      min: mins[i] ?? 0,
    });
  }
  return result;
}
