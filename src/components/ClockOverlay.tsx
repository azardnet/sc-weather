import type { ReactNode } from "react";

import type { ClockState } from "../lib/types";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { RiLoader4Line, RiSettings3Line } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export interface OverlayClockProps {
  date: string;
  temperature: string;
  city: string;
  usdt: string | null;
  gold: string | null;
  clock: ClockState;
  glassIntensity: number;
}

export function overlayGlassProps(glassIntensity: number) {
  const ratio = Math.min(1, Math.max(0, glassIntensity / 100));
  return {
    tint: 0.1 + ratio * 0.52,
    blur: ratio * 14,
  };
}

export function OverlaySettingsButton({
  onOpenSettings,
  glassIntensity = 50,
}: {
  onOpenSettings: () => void;
  glassIntensity?: number;
}) {
  const { tint } = overlayGlassProps(glassIntensity);
  return (
    <GlassButton
      type="button"
      material="clear"
      size="sm"
      tint={tint}
      data-settings-trigger
      aria-label="Settings"
      className="absolute top-4 right-4 z-10 size-10 px-0 rtl:right-auto rtl:left-4"
      onClick={onOpenSettings}
    >
      <RiSettings3Line />
      <span className="sr-only">Settings</span>
    </GlassButton>
  );
}

export function OverlayClockShell({
  children,
  onOpenSettings,
  glassIntensity = 50,
  className,
}: {
  children: ReactNode;
  onOpenSettings: () => void;
  glassIntensity?: number;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute inset-0 z-30 grid grid-rows-[auto_1fr_auto] items-center justify-items-center bg-[#060911] bg-[radial-gradient(65%_55%_at_20%_15%,rgba(56,189,248,0.14),transparent_65%),radial-gradient(60%_50%_at_82%_82%,rgba(129,140,248,0.14),transparent_65%)] px-[6vw] py-[6vh] pb-[5vh] font-sans text-white",
        className,
      )}
    >
      <OverlaySettingsButton onOpenSettings={onOpenSettings} glassIntensity={glassIntensity} />
      {children}
    </div>
  );
}

export function OverlayPrices({
  usdt,
  gold,
  glassIntensity = 50,
}: {
  usdt: string | null;
  gold: string | null;
  glassIntensity?: number;
}) {
  const { tint, blur } = overlayGlassProps(glassIntensity);
  return (
    <GlassCard
      tint={tint}
      blur={blur}
      className="flex items-center gap-[clamp(18px,4vw,40px)] rounded-full px-7 py-3"
    >
      <PriceBlock label="USDT" value={usdt} />
      <span className="h-7 w-px bg-white/15" aria-hidden="true" />
      <PriceBlock label="GOLD" value={gold} />
    </GlassCard>
  );
}

function PriceBlock({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex min-w-[88px] flex-col items-center gap-1.5">
      <span className="text-[10px] tracking-[0.22em] text-white/45">{label}</span>
      <span className="flex min-h-[1.2em] items-center text-[clamp(14px,1.8vw,18px)] font-normal tracking-[0.04em] text-white/85 tabular-nums">
        {value == null ? <RiLoader4Line size={16} className="animate-spin" /> : value}
      </span>
    </div>
  );
}

export function OverlayHeader({
  city,
  temperature,
  date,
  glassIntensity = 50,
}: {
  city: string;
  temperature: string;
  date: string;
  glassIntensity?: number;
}) {
  const { tint, blur } = overlayGlassProps(glassIntensity);
  return (
    <GlassCard
      tint={tint}
      blur={blur}
      className="flex items-baseline justify-center gap-[1.25em] rounded-full px-6 py-2.5"
    >
      {city ? <p className={metaText}>{city}</p> : null}
      {temperature ? (
        <p className={metaText}>
          {temperature}
          <span className="ms-px text-[0.85em] opacity-75">°</span>
        </p>
      ) : null}
      <p className={metaText}>{date.trim()}</p>
    </GlassCard>
  );
}

const metaText =
  "m-0 text-center text-[clamp(13px,1.5vw,17px)] font-normal leading-none tracking-[0.08em] text-white/75";
