import type { OverlayClockProps } from "./ClockOverlay";
import { OverlayClockShell, OverlayPrices, overlayGlassProps } from "./ClockOverlay";
import { GlassCard } from "@/components/liquid-glass/glass-card";

export default function ScriptClock({
  date,
  temperature,
  city,
  usdt,
  gold,
  clock,
  glassIntensity,
  onOpenSettings,
}: OverlayClockProps & { onOpenSettings: () => void }) {
  const [hours = "", minutes = ""] = clock.hour.split(":");
  const { tint, blur } = overlayGlassProps(glassIntensity);

  return (
    <OverlayClockShell
      onOpenSettings={onOpenSettings}
      glassIntensity={glassIntensity}
      className="bg-[#16110c] text-[#f3e6d0] bg-[radial-gradient(80%_65%_at_25%_20%,rgba(245,158,11,0.14),transparent_60%),radial-gradient(75%_60%_at_78%_80%,rgba(243,230,208,0.11),transparent_60%)]"
    >
      <GlassCard
        tint={tint}
        blur={blur}
        className="flex items-center gap-4 rounded-full px-7 py-2.5"
      >
        {city ? (
          <p className="m-0 text-center font-ephesis text-[clamp(26px,3.6vw,44px)] leading-none tracking-[0.1em] text-[#f3e6d0]/85">
            {city}
          </p>
        ) : null}
        {city && temperature ? (
          <span className="h-5 w-px bg-[#f3e6d0]/20" aria-hidden="true" />
        ) : null}
        {temperature ? (
          <p className="m-0 text-[clamp(14px,1.5vw,18px)] leading-none tracking-[0.18em] text-[#f3e6d0]/65">
            {temperature}
            <span className="ms-px text-[0.85em]">°</span>
          </p>
        ) : null}
      </GlassCard>

      <GlassCard
        tint={tint}
        blur={blur}
        className="flex flex-col items-center rounded-[38px] px-[clamp(28px,6vw,72px)] py-[clamp(24px,4vh,48px)]"
      >
        <p
          className="m-0 font-ephesis text-[clamp(88px,20vw,240px)] leading-[0.82] text-[#f3e6d0] [direction:ltr] [text-shadow:0_12px_40px_rgba(0,0,0,0.35)]"
          aria-hidden="true"
        >
          {hours}
          <span className="mx-[0.04em] text-[#f3e6d0]/40">:</span>
          <span className="relative inline-block">
            {minutes}
            {clock.second ? (
              <span className="absolute start-full bottom-[0.08em] ms-[0.08em] text-[0.22em] leading-none text-[#f3e6d0]/50">
                {clock.second.replace(/^:/, "")}
              </span>
            ) : null}
          </span>
        </p>
        <p className="mt-6 m-0 text-[clamp(14px,1.6vw,19px)] tracking-[0.16em] text-[#f3e6d0]/60">
          {date.trim()}
        </p>
      </GlassCard>

      <OverlayPrices usdt={usdt} gold={gold} glassIntensity={glassIntensity} />
    </OverlayClockShell>
  );
}
