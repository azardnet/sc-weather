import type { ClockState } from "../lib/types";

interface DigitalClockProps {
  clock: ClockState;
}

export default function DigitalClock({ clock }: DigitalClockProps) {
  const dateEn = clock.dateEn.trim();
  const dateFa = clock.date.trim();

  return (
    <div className="flex select-none flex-col items-center justify-center font-sans">
      <div className="relative flex items-baseline justify-center text-white [direction:ltr] [text-shadow:0_8px_32px_rgba(0,0,0,0.35)] light:text-black light:[text-shadow:0_4px_20px_rgba(255,255,255,0.45)]">
        <span
          id="time"
          className="text-[clamp(3.75rem,11vw,8.5rem)] leading-[0.9] font-semibold tracking-[-0.03em] tabular-nums"
        >
          {clock.hour}
        </span>

        {clock.second ? (
          <span
            id="sec"
            className="text-[clamp(3.75rem,11vw,8.5rem)] leading-[0.9] font-semibold tracking-[-0.03em] tabular-nums text-white/45 light:text-black/40"
          >
            {clock.second}
          </span>
        ) : null}

        {clock.midday ? (
          <span className="ms-2 self-start pt-[0.2em] text-[clamp(0.85rem,1.6vw,1.25rem)] leading-none font-medium tracking-[0.14em] text-white/55 light:text-black/50">
            {clock.midday}
          </span>
        ) : null}
      </div>

      {dateEn || dateFa ? (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[clamp(0.85rem,1.35vw,1.1rem)] tracking-[0.02em] text-white/80 [text-shadow:0_2px_12px_rgba(0,0,0,0.45)] light:text-black/75 light:[text-shadow:0_1px_8px_rgba(255,255,255,0.45)] max-[750px]:mt-3 max-[750px]:gap-2">
          {dateEn ? <span className="leading-none">{dateEn}</span> : null}
          {dateEn && dateFa ? (
            <span className="text-white/35 light:text-black/35" aria-hidden="true">
              •
            </span>
          ) : null}
          {dateFa ? (
            <span dir="rtl" className="leading-none">
              {dateFa}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
