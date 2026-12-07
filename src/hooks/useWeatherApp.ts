import type { CSSProperties, KeyboardEvent, RefObject } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { playHourChime } from "../lib/chime";
import { CITY_HAVE_IMAGE, CITY_HAVE_VIDEO } from "../lib/cities";
import {
  type ClockTheme,
  DEFAULT_CLOCK_THEME,
  isOverlayClockTheme,
  parseClockTheme,
} from "../lib/clock-theme";
import {
  CREATE_MAP_DELAY,
  DEFAULT_ANIMATION_DURATION,
  DEFAULT_CITY,
  DEFAULT_COLOR,
  DEFAULT_GLASS_INTENSITY,
  DEFAULT_NEWS_FONT_SIZE,
  DEFAULT_OPACITY,
  LOADING_DELAY,
  MAP_URL,
  MARKET_REFRESH_INTERVAL,
  PORTAL_MODAL_DELAY,
  REQUEST_INTERVAL,
  SPEED_DETECTION_DELAY,
} from "../lib/constants";
import { fetchForecast } from "../lib/forecast";
import { cityFromStorage, parseHistory } from "../lib/storage";
import { applyTheme, clearBodyBlur, setBodyBlurred, setBodyLoaded, setBodyRtl } from "../lib/theme";
import { translate } from "../lib/translate";
import type {
  ClockState,
  ForecastDay,
  Lang,
  PortalModalState,
  PricesState,
  SettingsLabels,
  WeatherSnapshot,
} from "../lib/types";
import type { SpeedSnapshot } from "../lib/utils";
import {
  arrayMove,
  assetUrl,
  checkExistJsFile,
  checkPersianCharacters,
  createJsFile,
  debounce,
  formatNumber,
  InitiateSpeedDetection,
  MeasureConnectionSpeed,
  NumbersToPersian,
  randomIntFromInterval,
  timeAgo,
  updateTime,
} from "../lib/utils";

function cityHasImage(id: number): boolean {
  return CITY_HAVE_IMAGE.some((item) =>
    typeof item.id === "number" ? item.id === id : item.id.includes(id),
  );
}

function resolveCityName(city: string): string {
  try {
    const parsed: unknown = JSON.parse(city);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return String(parsed[parsed.length - 1]);
    }
    return city;
  } catch {
    return city;
  }
}

export function useWeatherApp() {
  const [mainVisible, setMainVisible] = useState(false);
  const [headerDir, setHeaderDir] = useState<"left" | "right">("left");
  const [headerVisible, setHeaderVisible] = useState(true);
  const [cityListActive, setCityListActive] = useState(false);
  const [history, setHistory] = useState(() => parseHistory(localStorage.getItem("last_search")));
  const [inputValue, setInputValue] = useState("");
  const [placeholder, setPlaceholder] = useState(translate.en.TypeCity);
  const [color, setColor] = useState(() => localStorage.getItem("color") || DEFAULT_COLOR);
  const [mapOpacity, setMapOpacity] = useState(
    () => +(localStorage.getItem("opacity") || DEFAULT_OPACITY),
  );
  const [animationDuration, setAnimationDuration] = useState(
    () => +(localStorage.getItem("animation-duration") || DEFAULT_ANIMATION_DURATION),
  );
  const [newsFontSize, setNewsFontSize] = useState(
    () => +(localStorage.getItem("news-font-size") || DEFAULT_NEWS_FONT_SIZE),
  );
  const [glassIntensity, setGlassIntensity] = useState(() => {
    const raw = localStorage.getItem("glass-intensity");
    return raw !== null ? +raw : DEFAULT_GLASS_INTENSITY;
  });
  const [fullScreenImage, setFullScreenImage] = useState(
    () => localStorage.getItem("fsi") === "true",
  );
  const [clockTheme, setClockTheme] = useState<ClockTheme>(() => {
    const stored = localStorage.getItem("clock_theme");
    const theme = parseClockTheme(stored);
    if (stored === "neon") localStorage.setItem("clock_theme", theme);
    return theme;
  });
  const [clockSound, setClockSound] = useState(
    () => localStorage.getItem("clock_sound") === "true",
  );
  const [clock24Hour, setClock24Hour] = useState(
    () => localStorage.getItem("clock_24h") === "true",
  );
  const [showForecast, setShowForecast] = useState(
    () => localStorage.getItem("show_forecast") === "true",
  );
  const [forecast, setForecast] = useState<ForecastDay[]>([]);
  const [coords, setCoords] = useState<{ lat: number; lon: number } | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [portalModal, setPortalModal] = useState<PortalModalState>({
    active: false,
    text: "",
  });
  const [blurred, setBlurred] = useState(false);
  const [mapOverlayInterval, setMapOverlayInterval] = useState(false);
  const [showMapOverlayBottom, setShowMapOverlayBottom] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [weatherBg, setWeatherBg] = useState<string | null>(null);
  const [weatherOpacity, setWeatherOpacity] = useState(1);
  const [weatherStyle, setWeatherStyle] = useState<CSSProperties>({});
  const [cityTitle, setCityTitle] = useState("");
  const [flagSrc, setFlagSrc] = useState<string | null>(null);
  const [weatherIcon, setWeatherIcon] = useState<string | null>(null);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [lastUpdateLabel, setLastUpdateLabel] = useState("");
  const [clock, setClock] = useState<ClockState>({
    hour: "",
    second: "",
    midday: "",
    date: "",
    dateEn: "",
  });
  const [news, setNews] = useState("");
  const [prices, setPrices] = useState<PricesState>({
    btc: null,
    usdt: null,
    gold: null,
  });
  const [settingsLabels, setSettingsLabels] = useState<SettingsLabels>({
    reset: "Reset",
    submit: "Submit",
  });
  const [mainBlur, setMainBlur] = useState(false);
  const [speed, setSpeed] = useState<SpeedSnapshot>({
    status: "error",
    text: "",
    trend: null,
  });

  const lastUpdateRef = useRef(new Date());
  const cacheDataRef = useRef<{ lat: number; lon: number }>({
    lat: 53.4106,
    lon: -2.9779,
  });
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<YMapsMap | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const settingsRef = useRef<HTMLDivElement | null>(null);
  const settingsBtnRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const blurRef = useRef(false);
  const clockThemeRef = useRef(clockTheme);
  const clockSoundRef = useRef(clockSound);
  const clock24HourRef = useRef(clock24Hour);
  const lastChimeKeyRef = useRef("");
  const searchWeatherRef = useRef<(city: string, interval: boolean) => void>(() => {});

  useEffect(() => {
    blurRef.current = blurred;
  }, [blurred]);

  useEffect(() => {
    clockThemeRef.current = clockTheme;
  }, [clockTheme]);

  useEffect(() => {
    clockSoundRef.current = clockSound;
  }, [clockSound]);

  useEffect(() => {
    clock24HourRef.current = clock24Hour;
  }, [clock24Hour]);

  const markLoaded = useCallback((delay = true) => {
    setMainVisible(true);
    const finish = () => {
      setBlurred(false);
      setBodyLoaded();
    };
    if (delay) setTimeout(finish, LOADING_DELAY);
    else finish();
  }, []);

  const showPortalModal = useCallback((text: string) => {
    setBlurred(true);
    setBodyBlurred();
    setPortalModal({ active: true, text });
    setTimeout(() => {
      setPortalModal({ active: false, text: "" });
      clearBodyBlur();
      setBlurred(false);
    }, PORTAL_MODAL_DELAY);
  }, []);

  const closePortalModal = useCallback(() => {
    clearBodyBlur();
    setPortalModal({ active: false, text: "" });
    setBlurred(false);
  }, []);

  const clearMap = useCallback(() => {
    if (mapRef.current) mapRef.current.innerHTML = "";
    mapInstanceRef.current = null;
  }, []);

  const createMap = useCallback(
    (lat?: number, lon?: number) => {
      clearMap();
      if (!checkExistJsFile("yandex")) createJsFile(MAP_URL);

      setTimeout(() => {
        try {
          window.ymaps.ready(() => {
            mapInstanceRef.current = new window.ymaps.Map(mapRef.current, {
              center:
                lat && lon ? [lat, lon] : [cacheDataRef.current.lat, cacheDataRef.current.lon],
              zoom: 13,
              controls: [],
            });
            markLoaded();
          });
        } catch {
          clearMap();
          markLoaded();
          const isPersian = checkPersianCharacters(
            cityFromStorage(localStorage.getItem("last_search") || DEFAULT_CITY),
          );
          showPortalModal(isPersian ? translate.fa.ErrorLoadMap : translate.en.ErrorLoadMap);
        }
      }, CREATE_MAP_DELAY);
    },
    [clearMap, markLoaded, showPortalModal],
  );

  const updateWeatherDisplay = useCallback((result: any, isPersian: boolean) => {
    const main = result.main;
    const wind = result.wind;
    const weather0 = result.weather?.[0];
    if (!main || !wind || !weather0) return;

    setWeather({
      temp: main.temp,
      feels: main.feels_like,
      wind: wind.speed,
      description: weather0.description,
      max: main.temp_max,
      min: main.temp_min,
      humidity: main.humidity,
      isPersian,
    });
    setWeatherIcon(weather0.icon);
  }, []);

  const setupVideoBackground = useCallback(
    (cityId: number, cityVideoData: (typeof CITY_HAVE_VIDEO)[number]) => {
      setShowVideo(true);
      const videoCount = cityVideoData.videos?.length || 1;
      const randomNumber = randomIntFromInterval(0, cityVideoData.videos?.length) || 1;
      const key = `last_video_index_${cityId}`;
      let index = Number.parseInt(localStorage.getItem(key) || "0", 10);
      index = (index + 1) % videoCount;
      localStorage.setItem(key, String(index));
      setVideoSrc(assetUrl(`static/videos/${cityId}-${randomNumber}.mp4`));
    },
    [],
  );

  const updateSearchHistory = useCallback((cityName: string) => {
    setHistory((prev: string[]) => {
      let next = [...prev];
      if (next.includes(cityName)) {
        arrayMove(next, next.indexOf(cityName), next.length - 1);
      } else {
        if (next.length > 5) next = next.slice(1);
        next = [...next, cityName];
      }
      localStorage.setItem("last_search", JSON.stringify(next));
      return next;
    });
  }, []);

  const computeUI = useCallback(
    (result: any, city: string, interval: boolean) => {
      const isPersian = checkPersianCharacters(city);
      const cityVideo = CITY_HAVE_VIDEO.find((item) => item.id === result.id);

      if (cityVideo) {
        setupVideoBackground(result.id!, cityVideo);
        clearMap();
        setShowMapOverlayBottom(false);
      } else {
        setShowVideo(false);
        setVideoSrc(null);
        setShowMapOverlayBottom(true);
      }

      setMapOverlayInterval(false);
      lastUpdateRef.current = new Date();

      if (!interval) {
        if (result && city && !result.message) {
          setCityTitle(isPersian ? city : (result.name ?? ""));

          if (result.coord?.lat != null && result.coord?.lon != null) {
            cacheDataRef.current = {
              lat: result.coord.lat,
              lon: result.coord.lon,
            };
            setCoords({
              lat: result.coord.lat,
              lon: result.coord.lon,
            });
            const hasVideo = CITY_HAVE_VIDEO.some((i) => i.id === result.id);
            if (hasVideo) {
              clearMap();
              setShowMapOverlayBottom(false);
              markLoaded();
            } else if (!cityHasImage(result.id!)) {
              setShowMapOverlayBottom(true);
              setWeatherBg(null);
              createMap(result.coord.lat, result.coord.lon);
            } else {
              const cityImageData = CITY_HAVE_IMAGE.find((item) =>
                typeof item.id === "number" ? item.id === result.id : item.id.includes(result.id!),
              );
              const imageCount = cityImageData?.images?.length;
              const randomIndex =
                randomIntFromInterval(0, imageCount !== undefined ? imageCount - 1 : Number.NaN) ||
                0;
              const imageId = Array.isArray(cityImageData?.id)
                ? cityImageData.id[0]
                : cityImageData?.id;
              setWeatherBg(assetUrl(`static/image/${imageId}-${randomIndex + 1}.jpg`));
              setShowMapOverlayBottom(true);
              clearMap();
              markLoaded();
            }
          }

          if (result.sys?.country) {
            setFlagSrc(assetUrl(`static/flags/${result.sys.country.toLowerCase()}.svg`));
          }

          updateSearchHistory(isPersian ? city : (result.name ?? ""));
          updateWeatherDisplay(result, isPersian);
          localStorage.setItem("last_search_id", String(result.id));
          setTimeout(() => setMapOverlayInterval(true), 250);
        } else if (result?.message && city) {
          markLoaded();
          showPortalModal(isPersian ? translate.fa.CityNotFound : translate.en.CityNotFound);
          setTimeout(() => {
            searchWeatherRef.current(localStorage.getItem("last_search") || DEFAULT_CITY, false);
          }, 2500);
        }
      } else if (result?.main) {
        updateWeatherDisplay(result, isPersian);
      }
    },
    [
      clearMap,
      createMap,
      markLoaded,
      setupVideoBackground,
      showPortalModal,
      updateSearchHistory,
      updateWeatherDisplay,
    ],
  );

  const searchWeather = useCallback(
    (city: string, interval: boolean) => {
      const cityNameParam = resolveCityName(city);
      const isPersian = checkPersianCharacters(cityNameParam);
      const lang: Lang = isPersian ? "fa" : "en";

      if (!interval) {
        const nextColor = localStorage.getItem("color") || DEFAULT_COLOR;
        setColor(nextColor);
        applyTheme(nextColor);
        setMapOpacity(+(localStorage.getItem("opacity") || DEFAULT_OPACITY));
        setAnimationDuration(
          +(localStorage.getItem("animation-duration") || DEFAULT_ANIMATION_DURATION),
        );

        setBodyRtl(isPersian);
        if (isPersian) {
          setPlaceholder("اسم شهر را وارد کنید و Enter بزنید.");
          setSettingsLabels({ reset: "تنظیم مجدد", submit: "ذخیره" });
        } else {
          setPlaceholder("Type city and hit enter");
          setSettingsLabels({ reset: "Reset", submit: "Submit" });
        }
      }

      fetch(`https://azard.net/sc/get/?city=${cityNameParam}&lang=${lang}`)
        .then((res) => res.json() as Promise<any>)
        .then((result) => computeUI(result, cityNameParam, interval));
    },
    [computeUI],
  );

  useEffect(() => {
    searchWeatherRef.current = searchWeather;
  }, [searchWeather]);

  const fetchNews = useCallback(async () => {
    try {
      const res = await fetch("https://htmliha.ir/get/");
      const data = (await res.json()) as {
        data?: Array<{ source: string; title: string }>;
      };
      if (!data?.data) return;
      const newsText = data.data
        .map((item) => `${item.source}: ${item.title}`)
        .join("  \u0020   |    \u0020  ");
      setNews(newsText);
    } catch (error) {
      console.error("Error fetching news:", error);
    }
  }, []);

  const fetchMarketPrices = useCallback(async () => {
    const isFa = checkPersianCharacters(cityFromStorage(localStorage.getItem("last_search")));
    try {
      const res = await fetch(
        "https://apiv2.nobitex.ir/market/stats?srcCurrency=usdc,btc,rls&dstCurrency=rls,usdt&dstCurrency=rls,usdc&dstCurrency=rls,btc",
      );
      const data = (await res.json()) as {
        stats?: Record<string, { latest: number }>;
      };
      if (!data?.stats?.["usdc-rls"] || !data.stats["btc-usdt"]) {
        setPrices((p: PricesState) => ({
          ...p,
          btc: isFa ? "خطا" : "error",
          usdt: isFa ? "خطا" : "error",
        }));
        return;
      }
      setPrices((p: PricesState) => ({
        ...p,
        btc: formatNumber(data.stats!["btc-usdt"].latest),
        usdt: formatNumber(Math.round(data.stats!["usdc-rls"].latest / 10)),
      }));
    } catch {
      setPrices((p: PricesState) => ({
        ...p,
        btc: isFa ? "خطا" : "error",
        usdt: isFa ? "خطا" : "error",
      }));
    }
  }, []);

  const fetchGoldPrices = useCallback(async () => {
    const isFa = checkPersianCharacters(cityFromStorage(localStorage.getItem("last_search")));
    const setGoldError = () =>
      setPrices((p: PricesState) => ({ ...p, gold: isFa ? "خطا" : "error" }));

    try {
      const res = await fetch("https://azard.net/gold/");
      const data = (await res.json()) as { average?: number };
      if (data?.average) {
        setPrices((p: PricesState) => ({
          ...p,
          gold: formatNumber(data.average!),
        }));
        return;
      }
      setGoldError();
    } catch {
      try {
        const res2 = await fetch(
          "https://api.wallgold.ir/api/v1/price?symbol=GLD_18C_750TMN&side=buy",
        );
        const data2 = (await res2.json()) as {
          result?: { price?: number };
        };
        if (data2?.result?.price) {
          setPrices((p: PricesState) => ({
            ...p,
            gold: formatNumber(data2.result!.price!),
          }));
        } else {
          setGoldError();
        }
      } catch {
        setGoldError();
      }
    }
  }, []);

  useEffect(() => {
    applyTheme(color);
    setTimeout(() => InitiateSpeedDetection(setSpeed), 400);
    searchWeather(localStorage.getItem("last_search") || DEFAULT_CITY, false);
    fetchMarketPrices();
    fetchGoldPrices();
    fetchNews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const weatherTimer = setInterval(() => {
      searchWeatherRef.current(localStorage.getItem("last_search") || DEFAULT_CITY, true);
    }, REQUEST_INTERVAL);

    const speedTimer = setInterval(() => {
      MeasureConnectionSpeed(setSpeed);
    }, SPEED_DETECTION_DELAY);

    const marketTimer = setInterval(() => {
      fetchMarketPrices();
      fetchGoldPrices();
      fetchNews();
    }, MARKET_REFRESH_INTERVAL);

    const clockTimer = setInterval(() => {
      const cityName = cityFromStorage(localStorage.getItem("last_search") || DEFAULT_CITY);
      const isPersian = checkPersianCharacters(cityName);
      const now = new Date();
      const hours = now.getHours();
      const use24Hour = clock24HourRef.current;
      const midday = use24Hour ? "" : hours >= 12 ? "PM" : "AM";
      const hourValue = use24Hour ? updateTime(hours) : updateTime(hours % 12 || 12);
      const minStr = updateTime(now.getMinutes());
      const secStr = updateTime(now.getSeconds());

      if (clockSoundRef.current && now.getMinutes() === 0 && now.getSeconds() === 0) {
        const chimeKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}-${now.getHours()}`;
        if (lastChimeKeyRef.current !== chimeKey) {
          lastChimeKeyRef.current = chimeKey;
          playHourChime();
        }
      }

      setClock({
        hour: `${isPersian ? NumbersToPersian(hourValue) : hourValue}:${isPersian ? NumbersToPersian(minStr) : minStr}`,
        second: `:${isPersian ? NumbersToPersian(secStr) : secStr}`,
        midday,
        date: ` ${now.toLocaleDateString("fa-ir", {
          weekday: "long",
          year: "numeric",
          month: "numeric",
          day: "numeric",
        })} `,
        dateEn: ` ${now.toLocaleDateString("en-us", {
          weekday: "long",
          year: "numeric",
          month: "short",
          day: "numeric",
        })} `,
      });
    }, 1000);

    return () => {
      clearInterval(weatherTimer);
      clearInterval(speedTimer);
      clearInterval(marketTimer);
      clearInterval(clockTimer);
    };
  }, [fetchGoldPrices, fetchMarketPrices, fetchNews]);

  useEffect(() => {
    if (!showForecast || !coords) return;
    let cancelled = false;
    fetchForecast(coords.lat, coords.lon)
      .then((days) => {
        if (!cancelled) setForecast(days);
      })
      .catch(() => {
        if (!cancelled) setForecast([]);
      });
    return () => {
      cancelled = true;
    };
  }, [showForecast, coords]);

  useEffect(() => {
    if (!videoRef.current || !videoSrc) return;
    videoRef.current.load();
    videoRef.current.play().catch(() => {});
  }, [videoSrc]);

  const handleColorChange = useMemo(
    () =>
      debounce((value: string) => {
        setColor(value);
        applyTheme(value);
        localStorage.setItem("color", value);
      }, 40),
    [],
  );

  const handleOpacityChange = useMemo(
    () =>
      debounce((value: string) => {
        setMapOpacity(+value);
        localStorage.setItem("opacity", value);
      }, 40),
    [],
  );

  const handleAnimationChange = useMemo(
    () =>
      debounce((value: string) => {
        setAnimationDuration(+value);
        localStorage.setItem("animation-duration", value);
      }, 40),
    [],
  );

  const handleNewsFontSizeChange = useCallback((value: string) => {
    setNewsFontSize(+value);
    localStorage.setItem("news-font-size", value);
  }, []);

  const handleGlassIntensityChange = useCallback((value: string) => {
    setGlassIntensity(+value);
    localStorage.setItem("glass-intensity", value);
  }, []);

  useEffect(() => {
    const onFullScreenChange = () => {
      if (document.fullscreenElement) return;
      if (isOverlayClockTheme(clockThemeRef.current)) return;

      setHeaderVisible(true);
      setShowMapOverlayBottom(true);
      setWeatherStyle({});
      const lastId = +(localStorage.getItem("last_search_id") || 0);
      if (!cityHasImage(lastId)) createMap();
    };

    document.addEventListener("fullscreenchange", onFullScreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", onFullScreenChange);
    };
  }, [createMap]);

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    const { key, code } = event;
    const ignoreKeys = ["Backspace", "Control", "Alt", "Shift", "CapsLock", "Tab", "Enter"];

    if (!ignoreKeys.includes(key) && code !== "Space") {
      const isPersian = checkPersianCharacters(key);
      setHeaderDir(isPersian ? "right" : "left");
      setPlaceholder(isPersian ? translate.fa.TypeCity : translate.en.TypeCity);
    }

    if (key !== "Enter") return;
    event.preventDefault();
    setCityListActive(false);
    inputRef.current?.blur();
    if (blurRef.current) return;

    const city = event.currentTarget.value.trim();
    if (city.length > 1 && city.length < 22) {
      setTimeout(() => searchWeather(city, false), 120);
      setTimeout(() => setWeatherOpacity(1), LOADING_DELAY);
    } else {
      showPortalModal("invalid city");
    }
  };

  const onHistorySelect = (city: string) => {
    setInputValue(city);
    searchWeather(city, false);
  };

  const onOpenSettings = () => {
    setSettingsOpen(true);
    setMainBlur(true);
    setFullScreenImage(localStorage.getItem("fsi") === "true");
    setMapOpacity(+(localStorage.getItem("opacity") || DEFAULT_OPACITY));
    setAnimationDuration(+(localStorage.getItem("animation-duration") || 120));
    setNewsFontSize(+(localStorage.getItem("news-font-size") || DEFAULT_NEWS_FONT_SIZE));
    const rawGlass = localStorage.getItem("glass-intensity");
    setGlassIntensity(rawGlass !== null ? +rawGlass : DEFAULT_GLASS_INTENSITY);
  };

  const onFullscreen = () => {
    setHeaderVisible(false);
    if (localStorage.getItem("fsi") === "true") {
      setShowMapOverlayBottom(false);
      setWeatherStyle({
        marginTop: "0px",
        width: "100vw",
        height: "100vh",
      });
    } else {
      setWeatherStyle({
        width: "calc(100vw - 80px)",
        height: "calc(100vh - 64px)",
        marginTop: "32px",
        marginBottom: "32px",
        maxWidth: "none",
      });
    }
    document.documentElement.requestFullscreen();
  };

  const applyClockTheme = useCallback((theme: ClockTheme) => {
    setClockTheme(theme);
    localStorage.setItem("clock_theme", theme);

    if (theme === "classic") {
      setHeaderVisible(true);
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      return;
    }

    document.documentElement.requestFullscreen().catch(() => {});
  }, []);

  const onSettingsReset = () => {
    setColor(DEFAULT_COLOR);
    applyTheme(DEFAULT_COLOR);
    setMapOpacity(DEFAULT_OPACITY);
    setAnimationDuration(160);
    setNewsFontSize(DEFAULT_NEWS_FONT_SIZE);
    setGlassIntensity(DEFAULT_GLASS_INTENSITY);
    setMainBlur(false);
    setSettingsOpen(false);
    setFullScreenImage(false);
    setClockSound(false);
    setClock24Hour(false);
    setShowForecast(false);
    applyClockTheme(DEFAULT_CLOCK_THEME);
    localStorage.setItem("color", DEFAULT_COLOR);
    localStorage.setItem("opacity", String(DEFAULT_OPACITY));
    localStorage.setItem("news-font-size", String(DEFAULT_NEWS_FONT_SIZE));
    localStorage.setItem("glass-intensity", String(DEFAULT_GLASS_INTENSITY));
    localStorage.setItem("fsi", "false");
    localStorage.setItem("clock_sound", "false");
    localStorage.setItem("clock_24h", "false");
    localStorage.setItem("show_forecast", "false");
  };

  const onLastUpdateHover = () => {
    const hist = parseHistory(localStorage.getItem("last_search"));
    const isPersian = checkPersianCharacters([...hist].reverse()[0]);
    const lang: Lang = isPersian ? "fa" : "en";
    setLastUpdateLabel(`${translate[lang].lastUpdate} ${timeAgo(lastUpdateRef.current, lang)}`);
  };

  return {
    mainVisible,
    mainBlur,
    clockTheme,
    glassIntensity,
    header: {
      visible: headerVisible,
      glassIntensity,
      direction: headerDir,
      placeholder,
      inputValue,
      inputRef: inputRef as RefObject<HTMLInputElement | null>,
      history,
      cityListActive,
      settingsBtnRef: settingsBtnRef as RefObject<HTMLButtonElement | null>,
      onInputValueChange: (value: string) => {
        setInputValue(value);
        const lastChar = [...value].filter((ch) => ch.trim()).at(-1);
        if (!lastChar) return;
        const isPersian = checkPersianCharacters(lastChar);
        setHeaderDir(isPersian ? "right" : "left");
        setPlaceholder(isPersian ? translate.fa.TypeCity : translate.en.TypeCity);
      },
      onInputKeyDown,
      onFocus: () => setCityListActive(true),
      onBlur: () => setTimeout(() => setCityListActive(false), 100),
      onHistorySelect,
      onOpenSettings,
      onFullscreen,
    },
    weatherSection: {
      opacity: weatherOpacity,
      backgroundImage: weatherBg,
      style: weatherStyle,
      showVideo,
      videoRef: videoRef as RefObject<HTMLVideoElement | null>,
      videoSrc,
      mapRef: mapRef as RefObject<HTMLDivElement | null>,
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
    },
    portalModal: {
      active: portalModal.active,
      text: portalModal.text,
      onClose: closePortalModal,
    },
    settings: {
      open: settingsOpen,
      settingsRef: settingsRef as RefObject<HTMLDivElement | null>,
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
      labels: settingsLabels,
      onColorChange: handleColorChange,
      onOpacityChange: handleOpacityChange,
      onAnimationChange: handleAnimationChange,
      onNewsFontSizeChange: handleNewsFontSizeChange,
      onGlassIntensityChange: handleGlassIntensityChange,
      onFullScreenImageChange: (checked: boolean) => {
        setFullScreenImage(checked);
        localStorage.setItem("fsi", String(checked));
      },
      onClockThemeChange: applyClockTheme,
      onClockSoundChange: (checked: boolean) => {
        setClockSound(checked);
        localStorage.setItem("clock_sound", String(checked));
        // Unlock audio on user gesture so the next hour chime can play.
        if (checked) playHourChime();
      },
      onClock24HourChange: (checked: boolean) => {
        setClock24Hour(checked);
        localStorage.setItem("clock_24h", String(checked));
      },
      onShowForecastChange: (checked: boolean) => {
        setShowForecast(checked);
        localStorage.setItem("show_forecast", String(checked));
      },
      onReset: onSettingsReset,
      onSubmit: () => {
        setMainBlur(false);
        setSettingsOpen(false);
      },
    },
  };
}
