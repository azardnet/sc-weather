import type { ReactNode } from "react";

import type { PricesState } from "../lib/types";
import type { SpeedSnapshot } from "../lib/utils";
import {
  RiBitCoinLine,
  RiCoinLine,
  RiErrorWarningLine,
  RiLoader4Line,
  RiMoneyDollarCircleLine,
  RiWifiLine,
} from "@/components/ui/icon";
import { cn } from "@/lib/utils";

interface BottomOverlayProps {
  speed: SpeedSnapshot;
  news: string;
  animationDuration: number;
  newsFontSize: number;
  prices: PricesState;
}

function SpeedIcon({ status }: { status: SpeedSnapshot["status"] }) {
  if (status === "loading") {
    return <RiLoader4Line size={18} className="animate-spin max-[750px]:size-4" />;
  }
  if (status === "loaded") {
    return <RiWifiLine size={18} className="max-[750px]:size-4" />;
  }
  return <RiErrorWarningLine size={18} className="max-[750px]:size-4" />;
}

function PriceItem({
  icon,
  label,
  value,
  unit,
}: {
  icon: ReactNode;
  label: string;
  value: string | null;
  unit: string;
}) {
  return (
    <div className="inline-flex items-center gap-1.5 font-sans text-sm leading-none text-white [direction:ltr] light:text-black max-[750px]:text-xs">
      <span className="flex shrink-0 -translate-y-[2px] items-center opacity-70">{icon}</span>
      <span className="text-[11px] leading-none font-medium tracking-[0.1em] text-white/55 light:text-black/55 max-[750px]:text-[10px]">
        {label}
      </span>
      <span className="inline-flex items-center font-semibold leading-none tabular-nums">
        {value == null ? (
          <RiLoader4Line size={14} className="animate-spin opacity-80" />
        ) : (
          <>
            <span>{value}</span>
            <span className="ms-0.5 text-[85%] leading-none opacity-75">{unit}</span>
          </>
        )}
      </span>
    </div>
  );
}

export default function BottomOverlay({
  speed,
  news,
  animationDuration,
  newsFontSize,
  prices,
}: BottomOverlayProps) {
  return (
    <div className="flex w-full shrink-0 flex-col border-t border-white/10 bg-black/28 backdrop-blur-md light:border-black/10 light:bg-white/40">
      <div className="flex flex-wrap items-center justify-between gap-3 px-9 py-2.5 max-[750px]:px-5 max-[750px]:py-2">
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-2 font-sans text-sm leading-none text-white/85 transition-colors duration-[250ms] light:text-black/80 max-[750px]:text-xs",
            speed.trend === "top" && "text-emerald-300 light:text-emerald-700",
            speed.trend === "down" && "text-rose-300 light:text-rose-700",
          )}
        >
          <span className="flex shrink-0 -translate-y-[2px] items-center">
            <SpeedIcon status={speed.status} />
          </span>
          <span className="leading-none tabular-nums">{speed.text}</span>
        </span>

        <div className="flex flex-wrap items-center gap-4 max-[750px]:gap-2.5">
          <PriceItem icon={<RiBitCoinLine size={16} />} label="BTC" value={prices.btc} unit="$" />
          <span className="h-3.5 w-px bg-white/15 light:bg-black/15" aria-hidden="true" />
          <PriceItem
            icon={<RiMoneyDollarCircleLine size={16} />}
            label="USDC"
            value={prices.usdt}
            unit="T"
          />
          <span className="h-3.5 w-px bg-white/15 light:bg-black/15" aria-hidden="true" />
          <PriceItem icon={<RiCoinLine size={16} />} label="GOLD" value={prices.gold} unit="T" />
        </div>
      </div>

      {news ? (
        <div className="flex min-h-12 w-full items-center overflow-hidden border-t border-white/8 bg-black/18 py-4 light:border-black/8 light:bg-white/25 max-[750px]:min-h-10 max-[750px]:py-3">
          <div className="flex min-w-0 flex-1 items-center overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
            <span
              className="news-marquee inline-flex font-sans leading-snug font-medium text-white/90 light:text-black/85"
              style={{
                animationDuration: `${animationDuration}s`,
                fontSize: `${newsFontSize}px`,
              }}
            >
              <span className="shrink-0 whitespace-nowrap px-8 [direction:rtl]">{news}</span>
              <span className="shrink-0 whitespace-nowrap px-8 [direction:rtl]" aria-hidden>
                {news}
              </span>
            </span>
          </div>
        </div>
      ) : null}
    </div>
  );
}
