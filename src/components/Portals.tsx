import type { ReactNode, RefObject } from "react";

import { CLOCK_THEME_LABELS, CLOCK_THEMES, type ClockTheme } from "../lib/clock-theme";
import type { SettingsLabels } from "../lib/types";
import { RangeSlider } from "@/components/liquid-glass/controls/RangeSlider";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { AzardLogo } from "@/components/ui/logo";

export function LoadingPortal() {
  return (
    <div className="loaded:hidden fixed inset-0 z-[1] m-auto flex h-full w-full items-center justify-center bg-black transition-opacity duration-[250ms]">
      <div className="relative flex size-[200px] items-center justify-center overflow-hidden rounded-full bg-white/10">
        <AzardLogo />
      </div>
    </div>
  );
}

interface PortalModalProps {
  active: boolean;
  text: string;
  onClose: () => void;
  container?: HTMLElement | null;
}

export function PortalModal({ active, text, onClose }: PortalModalProps) {
  return (
    <GlassDialog
      open={active}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <GlassDialogContent className="font-sans">
        <GlassDialogTitle>Notice</GlassDialogTitle>
        <GlassDialogDescription>{text}</GlassDialogDescription>
        <GlassDialogFooter>
          <GlassDialogClose variant="solid" onClick={onClose}>
            OK
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  );
}

interface SettingsPortalProps {
  open: boolean;
  settingsRef: RefObject<HTMLDivElement | null>;
  color: string;
  mapOpacity: number;
  animationDuration: number;
  newsFontSize: number;
  glassIntensity: number;
  fullScreenImage: boolean;
  clockTheme: ClockTheme;
  clockSound: boolean;
  clock24Hour: boolean;
  showForecast: boolean;
  labels: SettingsLabels;
  onColorChange: (value: string) => void;
  onOpacityChange: (value: string) => void;
  onAnimationChange: (value: string) => void;
  onNewsFontSizeChange: (value: string) => void;
  onGlassIntensityChange: (value: string) => void;
  onFullScreenImageChange: (checked: boolean) => void;
  onClockThemeChange: (value: ClockTheme) => void;
  onClockSoundChange: (checked: boolean) => void;
  onClock24HourChange: (checked: boolean) => void;
  onShowForecastChange: (checked: boolean) => void;
  onReset: () => void;
  onSubmit: () => void;
  container?: HTMLElement | null;
}

function SettingRow({
  en,
  fa,
  valueLabel,
  children,
}: {
  en: string;
  fa: string;
  valueLabel?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-sm font-medium">
        <span className="rtl:hidden">{en}</span>
        <span className="hidden rtl:inline">{fa}</span>
        {valueLabel ? (
          <span className="ms-2 text-xs tabular-nums opacity-60">{valueLabel}</span>
        ) : null}
      </span>
      {children}
    </div>
  );
}

export function SettingsPortal({
  open,
  settingsRef,
  color,
  mapOpacity,
  animationDuration,
  newsFontSize,
  glassIntensity,
  fullScreenImage,
  clockTheme,
  clockSound,
  clock24Hour,
  showForecast,
  labels,
  onColorChange,
  onOpacityChange,
  onAnimationChange,
  onNewsFontSizeChange,
  onGlassIntensityChange,
  onFullScreenImageChange,
  onClockThemeChange,
  onClockSoundChange,
  onClock24HourChange,
  onShowForecastChange,
  onReset,
  onSubmit,
}: SettingsPortalProps) {
  const isPersian = labels.submit === "ذخیره";
  const themeOptions = CLOCK_THEMES.map((theme) => ({
    value: theme,
    label: isPersian ? CLOCK_THEME_LABELS[theme].fa : CLOCK_THEME_LABELS[theme].en,
  }));

  return (
    <GlassDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onSubmit();
      }}
    >
      <GlassDialogContent
        tint={0.25 + (glassIntensity / 100) * 0.5}
        blur={Math.max(4, (glassIntensity / 100) * 16)}
        className="w-[min(26rem,calc(100%-2rem))] font-sans"
      >
        <div ref={settingsRef} className="flex flex-col gap-3.5">
          <GlassDialogTitle>
            <span className="rtl:hidden">Settings</span>
            <span className="hidden rtl:inline">تنظیمات</span>
          </GlassDialogTitle>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">{isPersian ? "تم ساعت" : "Clock theme"}</span>
            <GlassTabs
              aria-label={isPersian ? "تم ساعت" : "Clock theme"}
              size="sm"
              value={clockTheme}
              options={themeOptions}
              onValueChange={onClockThemeChange}
              className="w-full justify-between"
            />
          </div>

          <div className="flex flex-col gap-3 pt-1">
            <SettingRow en="Clock sound" fa="صدای ساعت">
              <Switch label="" size="sm" checked={clockSound} onChange={onClockSoundChange} />
            </SettingRow>

            <SettingRow en="24-hour clock" fa="ساعت ۲۴ ساعته">
              <Switch label="" size="sm" checked={clock24Hour} onChange={onClock24HourChange} />
            </SettingRow>

            <SettingRow en="Full screen image" fa="عکس تمام صفحه">
              <Switch
                label=""
                size="sm"
                checked={fullScreenImage}
                onChange={onFullScreenImageChange}
              />
            </SettingRow>

            <SettingRow en="Multi-day forecast" fa="پیش‌بینی چند روز آینده">
              <Switch label="" size="sm" checked={showForecast} onChange={onShowForecastChange} />
            </SettingRow>

            <SettingRow en="Color" fa="رنگ">
              <input
                type="color"
                id="favcolor"
                value={color}
                onChange={(e) => onColorChange(e.target.value)}
                className="h-8 w-14 cursor-pointer rounded-full border border-current/15 bg-transparent p-0.5"
              />
            </SettingRow>

            <SettingRow en="Main opacity" fa="تاری رنگ اصلی" valueLabel={`${mapOpacity}%`}>
              <div className="w-36">
                <RangeSlider
                  label=""
                  showValue={false}
                  size="sm"
                  min={0}
                  max={100}
                  value={mapOpacity}
                  onChange={(value) => onOpacityChange(String(Math.round(value)))}
                />
              </div>
            </SettingRow>

            <SettingRow en="News speed" fa="سرعت اخبار" valueLabel={`${animationDuration}s`}>
              <div className="w-36">
                <RangeSlider
                  label=""
                  showValue={false}
                  size="sm"
                  min={60}
                  max={360}
                  value={animationDuration}
                  onChange={(value) => onAnimationChange(String(Math.round(value)))}
                />
              </div>
            </SettingRow>

            <SettingRow en="News font size" fa="اندازه فونت اخبار" valueLabel={`${newsFontSize}px`}>
              <div className="w-36">
                <RangeSlider
                  label=""
                  showValue={false}
                  size="sm"
                  min={12}
                  max={32}
                  value={newsFontSize}
                  onChange={(value) => onNewsFontSizeChange(String(Math.round(value)))}
                />
              </div>
            </SettingRow>

            <SettingRow en="Glass intensity" fa="میزان شیشه" valueLabel={`${glassIntensity}%`}>
              <div className="w-36">
                <RangeSlider
                  label=""
                  showValue={false}
                  size="sm"
                  min={0}
                  max={100}
                  value={glassIntensity}
                  onChange={(value) => onGlassIntensityChange(String(Math.round(value)))}
                />
              </div>
            </SettingRow>
          </div>

          <GlassDialogFooter>
            <GlassDialogClose variant="quiet" onClick={onReset}>
              {labels.reset}
            </GlassDialogClose>
            <GlassDialogClose variant="solid" onClick={onSubmit}>
              {labels.submit}
            </GlassDialogClose>
          </GlassDialogFooter>
        </div>
      </GlassDialogContent>
    </GlassDialog>
  );
}
