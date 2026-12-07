import type { ForecastDay } from "../lib/types";
import { NumbersToPersian } from "../lib/utils";
import { WeatherIcon } from "@/components/ui/weather-icon";

interface ForecastStripProps {
  days: ForecastDay[];
  isPersian: boolean;
}

function formatDayName(isoDate: string, isPersian: boolean): string {
  const date = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString(isPersian ? "fa-IR" : "en-US", {
    weekday: isPersian ? "long" : "short",
  });
}

function formatRoundedTemp(value: number, isPersian: boolean): string {
  const rounded = String(Math.round(value));
  return isPersian ? NumbersToPersian(rounded) : rounded;
}

export default function ForecastStrip({ days, isPersian }: ForecastStripProps) {
  if (days.length === 0) return null;

  return (
    <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 font-sans text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.45)] light:text-black light:[text-shadow:0_1px_6px_rgba(255,255,255,0.45)] max-[750px]:mt-4 max-[750px]:gap-x-4">
      {days.map((day) => (
        <div key={day.date} className="flex min-w-[54px] flex-col items-center gap-1.5">
          <span className="text-[11px] font-medium tracking-[0.06em] text-white/60 uppercase light:text-black/55 rtl:tracking-normal">
            {formatDayName(day.date, isPersian)}
          </span>
          <WeatherIcon code={day.icon} size={20} className="size-5 opacity-90 drop-shadow-sm" />
          <div className="flex items-center gap-1 text-xs leading-none tabular-nums [direction:ltr]">
            <span className="font-semibold text-white/90 light:text-black/85">
              {formatRoundedTemp(day.max, isPersian)}°
            </span>
            <span className="text-white/45 light:text-black/45">
              {formatRoundedTemp(day.min, isPersian)}°
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
