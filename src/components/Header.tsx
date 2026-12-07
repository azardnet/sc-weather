import type { KeyboardEventHandler, RefObject } from "react";

import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from "@/components/liquid-glass/glass-button-group";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { RiFullscreenLine, RiSettings3Line } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export interface HeaderProps {
  visible: boolean;
  glassIntensity: number;
  direction: string;
  placeholder: string;
  inputValue: string;
  inputRef: RefObject<HTMLInputElement | null>;
  history: string[];
  cityListActive: boolean;
  settingsBtnRef: RefObject<HTMLButtonElement | null>;
  onInputValueChange: (value: string) => void;
  onInputKeyDown: KeyboardEventHandler<HTMLInputElement>;
  onFocus: () => void;
  onBlur: () => void;
  onHistorySelect: (item: string) => void;
  onOpenSettings: () => void;
  onFullscreen: () => void;
}

export default function Header({
  visible,
  glassIntensity,
  direction,
  placeholder,
  inputValue,
  inputRef,
  history,
  cityListActive,
  onInputValueChange,
  onInputKeyDown,
  onFocus,
  onBlur,
  onHistorySelect,
  onOpenSettings,
  onFullscreen,
}: HeaderProps) {
  const ratio = Math.min(1, Math.max(0, glassIntensity / 100));
  const inputTint = 0.2 + ratio * 0.6;
  const inputBlur = ratio * 10;

  return (
    <header
      dir={direction === "right" ? "rtl" : "ltr"}
      className={cn(
        "relative z-20 mt-4 flex w-[88vw] max-w-[1440px] shrink-0 items-center justify-between gap-3 max-[750px]:mt-3 max-[750px]:w-[92vw] max-[450px]:w-[95vw]",
        visible ? "flex" : "hidden",
      )}
    >
      <form className="relative w-full max-w-md" onSubmit={(e) => e.preventDefault()}>
        <GlassInput
          ref={inputRef}
          size="md"
          tint={inputTint}
          blur={inputBlur}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          value={inputValue}
          onValueChange={onInputValueChange}
          onKeyDown={onInputKeyDown}
          onFocus={onFocus}
          onBlur={onBlur}
          className="w-full"
        />
        {history.length > 0 ? (
          <GlassCard
            tint={0.72}
            blur={10}
            className={cn(
              "absolute top-full right-0 left-0 z-50 mt-2 rounded-2xl p-1.5 will-change-transform transition-[visibility,transform,opacity] duration-200",
              cityListActive
                ? "visible translate-y-0 opacity-100"
                : "pointer-events-none invisible -translate-y-2 opacity-0",
            )}
          >
            <ul className="flex list-none flex-col gap-0.5">
              {history.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    className="flex h-9 w-full cursor-pointer items-center rounded-xl px-3 text-start font-sans text-sm font-medium text-current transition-colors hover:bg-black/8 dark:hover:bg-white/12"
                    onClick={() => onHistorySelect(item)}
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </GlassCard>
        ) : null}
      </form>

      <GlassButtonGroup material="clear" size="md" tint={inputTint} aria-label="Controls">
        <GlassButtonGroupItem data-settings-trigger reveal="Settings" onClick={onOpenSettings}>
          <RiSettings3Line />
        </GlassButtonGroupItem>
        <GlassButtonGroupSeparator />
        <GlassButtonGroupItem reveal="Fullscreen" onClick={onFullscreen}>
          <RiFullscreenLine />
        </GlassButtonGroupItem>
      </GlassButtonGroup>
    </header>
  );
}
