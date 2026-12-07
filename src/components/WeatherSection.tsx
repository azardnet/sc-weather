import type { CSSProperties, RefObject } from "react";

import type { ClockState, ForecastDay, PricesState, WeatherSnapshot } from "../lib/types";
import type { SpeedSnapshot } from "../lib/utils";
import BottomOverlay from "./BottomOverlay";
import DigitalClock from "./DigitalClock";
import ForecastStrip from "./ForecastStrip";
import WeatherData from "./WeatherData";
import { cn } from "@/lib/utils";

interface WeatherSectionProps {
  opacity: number;
  backgroundImage: string | null;
  style: CSSProperties;
  showVideo: boolean;
  videoRef: RefObject<HTMLVideoElement | null>;
  videoSrc: string | null;
  mapRef: RefObject<HTMLDivElement | null>;
  speed: SpeedSnapshot;
  news: string;
  animationDuration: number;
  newsFontSize: number;
  glassIntensity: number;
  prices: PricesState;
  mapOverlayInterval: boolean;
  color: string;
  showMapOverlayBottom: boolean;
  mapOpacity: number;
  flagSrc: string | null;
  cityTitle: string;
  weather: WeatherSnapshot | null;
  weatherIcon: string | null;
  showForecast: boolean;
  forecast: ForecastDay[];
  lastUpdateLabel: string;
  onLastUpdateHover: () => void;
  clock: ClockState;
}

export default function WeatherSection({
  opacity,
  backgroundImage,
  style,
  showVideo,
  videoRef,
  videoSrc,
  mapRef,
  speed,
  news,
  animationDuration,
  newsFontSize,
  glassIntensity,
  prices,
  mapOverlayInterval,
  color,
  showMapOverlayBottom,
  mapOpacity,
  flagSrc,
  cityTitle,
  weather,
  weatherIcon,
  showForecast,
  forecast,
  lastUpdateLabel,
  onLastUpdateHover,
  clock,
}: WeatherSectionProps) {
  const isFullBleed = style.width === "100vw";

  return (
    <section
      className={cn(
        "relative mt-3 mb-4 min-h-0 w-[88vw] max-w-[1440px] flex-1 overflow-hidden bg-cover bg-center bg-no-repeat transition-[border-radius,width,height] duration-300 max-[750px]:w-[92vw] max-[450px]:w-[95vw]",
        isFullBleed
          ? "mt-0 mb-0 max-w-none rounded-none border-0"
          : "rounded-2xl border border-white/12 shadow-[0_24px_60px_rgba(0,0,0,0.35)] light:border-black/12",
      )}
      style={{
        opacity,
        backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
        ...style,
      }}
    >
      <div className={cn("absolute inset-0 overflow-hidden", showVideo ? "block" : "hidden")}>
        <video
          ref={videoRef}
          className="h-full w-full max-w-none object-cover"
          autoPlay
          muted
          loop
          playsInline
        >
          {videoSrc ? <source src={videoSrc} type="video/mp4" /> : null}
        </video>
      </div>

      <div className="absolute inset-0 h-full w-full" ref={mapRef} />

      <div
        className={cn(
          "pointer-events-none absolute inset-0 z-[1] transition-colors duration-[250ms]",
          mapOverlayInterval && "bg-black/30",
        )}
      >
        <span
          className="absolute inset-0"
          style={{
            backgroundColor: color,
            opacity: mapOpacity / 100,
          }}
        />
        <span className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/45 light:from-white/25 light:via-transparent light:to-white/35" />
        <span
          className={cn(
            "absolute right-0 -bottom-[5px] -left-0.5 h-[35px] w-[calc(100%+4px)]",
            showMapOverlayBottom ? "flex" : "hidden",
          )}
          style={{ backgroundColor: color }}
        >
          <span
            className="absolute -bottom-[15px] h-10 w-full"
            style={{ backgroundColor: color }}
          />
        </span>
      </div>

      <div className="absolute inset-0 z-[2] flex h-full w-full flex-col justify-between">
        <WeatherData
          cityTitle={cityTitle}
          flagSrc={flagSrc}
          weather={weather}
          weatherIcon={weatherIcon}
          lastUpdateLabel={lastUpdateLabel}
          onLastUpdateHover={onLastUpdateHover}
        />

        <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-6 py-2">
          <DigitalClock clock={clock} />
          {showForecast ? (
            <ForecastStrip days={forecast} isPersian={Boolean(weather?.isPersian)} />
          ) : null}
        </div>

        <BottomOverlay
          speed={speed}
          news={news}
          animationDuration={animationDuration}
          newsFontSize={newsFontSize}
          glassIntensity={glassIntensity}
          prices={prices}
        />
      </div>
    </section>
  );
}
