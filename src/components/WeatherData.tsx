import type { ReactNode } from "react";

import { TO_FIXED, UNIT } from "../lib/constants";
import { formatHumidity, formatTemp } from "../lib/format";
import { translate } from "../lib/translate";
import type { WeatherSnapshot } from "../lib/types";
import { NumbersToPersian } from "../lib/utils";
import { Button } from "@/components/ui/button";
import {
  RiArrowDownSLine,
  RiArrowUpSLine,
  RiDropLine,
  RiInformationLine,
  RiWindyLine,
} from "@/components/ui/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { WeatherIcon } from "@/components/ui/weather-icon";

interface WeatherDataProps {
  cityTitle: string;
  flagSrc: string | null;
  weather: WeatherSnapshot | null;
  weatherIcon: string | null;
  lastUpdateLabel: string;
  onLastUpdateHover: () => void;
}

function TempValue({
  value,
  isPersian,
  unitClass,
}: {
  value: number;
  isPersian: boolean;
  unitClass: string;
}) {
  return (
    <span className="inline-block tabular-nums [direction:ltr]">
      {formatTemp(value, isPersian)}
      <span className={unitClass}>{UNIT}</span>
    </span>
  );
}

function StatLine({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[clamp(0.8rem,1.05vw,0.95rem)] leading-none text-white/75 light:text-black/70">
      {icon ? <span className="flex shrink-0 items-center opacity-80">{icon}</span> : null}
      <span>{children}</span>
    </span>
  );
}

export default function WeatherData({
  cityTitle,
  flagSrc,
  weather,
  weatherIcon,
  lastUpdateLabel,
  onLastUpdateHover,
}: WeatherDataProps) {
  const lang = weather?.isPersian ? "fa" : "en";
  const unitSm = "ms-0.5 text-[78%] opacity-80";

  return (
    <div className="grid w-full grid-cols-[1fr_auto_1fr] items-start gap-6 px-9 pt-7 font-sans text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.4)] light:text-black light:[text-shadow:0_1px_8px_rgba(255,255,255,0.45)] max-[750px]:grid-cols-2 max-[750px]:gap-y-4 max-[750px]:px-5 max-[750px]:pt-5">
      {/* Start column: Temperature, Feels Like, Wind */}
      <div className="flex flex-col items-start gap-1.5 max-[750px]:order-2">
        {weather ? (
          <>
            <div className="flex min-h-11 items-center gap-1.5 max-[750px]:min-h-9">
              <span className="flex items-start leading-none">
                <span className="text-[clamp(2rem,3.1vw,2.9rem)] font-semibold tracking-tight tabular-nums [direction:ltr]">
                  {formatTemp(weather.temp, weather.isPersian)}
                </span>
                <span className="ms-0.5 mt-1 text-[clamp(0.85rem,1.2vw,1.1rem)] font-medium opacity-80">
                  {UNIT}
                </span>
              </span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    className="mt-0.5 self-start text-white/45 hover:bg-white/10 hover:text-white light:text-black/45 light:hover:bg-black/10 light:hover:text-black"
                    onMouseEnter={onLastUpdateHover}
                  >
                    <RiInformationLine size={16} />
                    <span className="sr-only">{lastUpdateLabel}</span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>{lastUpdateLabel}</TooltipContent>
              </Tooltip>
            </div>

            <StatLine>
              <span className="opacity-80">{translate[lang].FeelsLike}</span>{" "}
              <TempValue value={weather.feels} isPersian={weather.isPersian} unitClass={unitSm} />
            </StatLine>

            <StatLine icon={<RiWindyLine size={16} />}>
              <span className="inline-block tabular-nums rtl:[direction:rtl]">
                {weather.isPersian ? (
                  <>
                    {NumbersToPersian(weather.wind.toFixed(TO_FIXED))}{" "}
                    <span>{translate.fa.WindSpeedUnit}</span>
                  </>
                ) : (
                  `${weather.wind.toFixed(TO_FIXED)} ${translate.en.WindSpeedUnit}`
                )}
              </span>
            </StatLine>
          </>
        ) : null}
      </div>

      {/* Center column: City Name & Flag */}
      <div className="flex items-center justify-center gap-3 self-center max-[750px]:order-1 max-[750px]:col-span-2">
        {flagSrc ? (
          <span
            aria-hidden="true"
            className="h-5 w-8 shrink-0 rounded-[3px] bg-cover bg-center opacity-85 shadow-sm ring-1 ring-white/25 light:ring-black/15 max-[750px]:h-4 max-[750px]:w-6"
            style={{ backgroundImage: `url("${flagSrc}")` }}
          />
        ) : null}
        <h1 className="m-0">
          <b className="block font-ephesis text-[clamp(2.4rem,4.3vw,4rem)] leading-[1.05] font-normal tracking-[0.08em] whitespace-pre capitalize text-white/95 [text-shadow:0_4px_20px_rgba(0,0,0,0.4)] light:text-black/90 light:[text-shadow:0_2px_10px_rgba(255,255,255,0.45)] rtl:font-sans rtl:text-[clamp(1.9rem,3.2vw,2.9rem)] rtl:font-semibold rtl:leading-tight rtl:tracking-normal">
            {cityTitle}
          </b>
        </h1>
      </div>

      {/* End column: Condition, High/Low, Humidity */}
      <div className="flex flex-col items-end gap-1.5 text-end max-[750px]:order-3">
        {weather ? (
          <>
            <div className="flex min-h-11 items-center justify-end gap-2 max-[750px]:min-h-9">
              <WeatherIcon
                code={weatherIcon}
                size={34}
                className="size-8 shrink-0 opacity-90 drop-shadow-sm max-[750px]:size-7"
              />
              <span className="text-[clamp(1.15rem,1.8vw,1.65rem)] leading-none font-medium capitalize text-white/95 light:text-black/90">
                {weather.description}
              </span>
            </div>

            <div className="flex items-center justify-end gap-3.5">
              <StatLine icon={<RiArrowUpSLine size={17} />}>
                <TempValue value={weather.max} isPersian={weather.isPersian} unitClass={unitSm} />
              </StatLine>
              <StatLine icon={<RiArrowDownSLine size={17} />}>
                <TempValue value={weather.min} isPersian={weather.isPersian} unitClass={unitSm} />
              </StatLine>
            </div>

            <StatLine icon={<RiDropLine size={16} />}>
              <span className="inline-block tabular-nums [direction:ltr]">
                {formatHumidity(weather.humidity, weather.isPersian)}
                <span className="ms-0.5 text-[80%] opacity-80">%</span>
              </span>
            </StatLine>
          </>
        ) : null}
      </div>
    </div>
  );
}
