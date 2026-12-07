import type { ReactNode } from "react";

import type { PricesState } from "../lib/types";
import type { SpeedSnapshot } from "../lib/utils";
import { GlassCard } from "@/components/liquid-glass/glass-card";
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
  glassIntensity: number;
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
    <div className="inline-flex items-center gap-1.5 font-sans text-sm leading-none [direction:ltr] max-[750px]:text-xs">
      <span className="flex shrink-0 -translate-y-[1px] items-center opacity-70">{icon}</span>
      <span className="text-[11px] leading-none font-medium tracking-[0.1em] opacity-60 max-[750px]:text-[10px]">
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
  glassIntensity,
  prices,
}: BottomOverlayProps) {
  const ratio = Math.min(1, Math.max(0, glassIntensity / 100));
  const tint = 0.08 + ratio * 0.62;
  const blur = ratio * 16;

  return (
    <div className="w-full shrink-0 px-6 pb-4 max-[750px]:px-3 max-[750px]:pb-3">
      <GlassCard
        tint={tint}
        blur={blur}
        className="flex w-full flex-col overflow-hidden rounded-[22px] p-0"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-2.5 max-[750px]:px-4 max-[750px]:py-2">
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-2 font-sans text-sm leading-none transition-colors duration-[250ms] max-[750px]:text-xs",
              speed.trend === "top" && "text-emerald-300 light:text-emerald-700",
              speed.trend === "down" && "text-rose-300 light:text-rose-700",
            )}
          >
            <span className="flex shrink-0 -translate-y-[1px] items-center">
              <SpeedIcon status={speed.status} />
            </span>
            <span className="leading-none tabular-nums">{speed.text}</span>
          </span>

          <div className="flex flex-wrap items-center gap-4 max-[750px]:gap-2.5">
            <PriceItem icon={<RiBitCoinLine size={16} />} label="BTC" value={prices.btc} unit="$" />
            <span className="h-3.5 w-px bg-current opacity-15" aria-hidden="true" />
            <PriceItem
              icon={<RiMoneyDollarCircleLine size={16} />}
              label="USDC"
              value={prices.usdt}
              unit="T"
            />
            <span className="h-3.5 w-px bg-current opacity-15" aria-hidden="true" />
            <PriceItem icon={<RiCoinLine size={16} />} label="GOLD" value={prices.gold} unit="T" />
          </div>
        </div>

        {news ? (
          <div className="flex min-h-10 w-full items-center overflow-hidden border-t border-current/10 py-2.5 max-[750px]:min-h-9 max-[750px]:py-2">
            <div className="flex min-w-0 flex-1 items-center overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
              <span
                className="news-marquee inline-flex font-sans leading-snug font-medium opacity-95"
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
      </GlassCard>
    </div>
  );
}
