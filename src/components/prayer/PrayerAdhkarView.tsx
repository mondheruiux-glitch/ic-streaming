import * as React from "react";
import {
  Bell,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  LocateFixed,
  MapPin,
  Navigation,
  Settings2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  CALCULATION_METHODS,
  GLOBAL_CITIES,
  PRAYER_ORDER,
  computeActivePrayerState,
  fetchPrayerDay,
  formatDateKey,
  parseTimeToSeconds,
  type PrayerDayData,
  type PrayerLocation,
  type PrayerName,
} from "../../lib/prayer-engine";
import WeatherSkyCanvas from "./WeatherSkyCanvas";
import CelestialArc from "./CelestialArc";
import QiblaCompass from "./QiblaCompass";
import AdhkarList from "./AdhkarList";

type NotificationPermissionState = NotificationPermission | "unsupported";
type ReminderLeadMinutes = 0 | 5 | 10 | 15;

const SETTINGS_STORAGE_KEY = "ic_prayer_settings_v1";

const DEFAULT_REMINDERS: Record<PrayerName, boolean> = {
  Fajr: false,
  Sunrise: false,
  Dhuhr: false,
  Asr: false,
  Maghrib: false,
  Isha: false,
};

interface SavedSettings {
  location: PrayerLocation;
  method: number;
  school: number;
  reminders: Record<PrayerName, boolean>;
  leadMinutes: ReminderLeadMinutes;
}

function sanitizeReminders(raw: unknown): Record<PrayerName, boolean> {
  const next = { ...DEFAULT_REMINDERS };
  if (raw && typeof raw === "object") {
    for (const prayer of PRAYER_ORDER) {
      if (typeof (raw as Record<string, unknown>)[prayer] === "boolean") {
        next[prayer] = Boolean((raw as Record<string, unknown>)[prayer]);
      }
    }
  }
  return next;
}

function sanitizeLeadMinutes(raw: unknown): ReminderLeadMinutes {
  return raw === 5 || raw === 10 || raw === 15 ? raw : 0;
}

function loadSettings(): SavedSettings {
  const defaultLoc = GLOBAL_CITIES[0]; // London
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return {
        location: defaultLoc,
        method: defaultLoc.defaultMethod,
        school: 0,
        reminders: { ...DEFAULT_REMINDERS },
        leadMinutes: 0,
      };
    }
    const parsed = JSON.parse(raw);
    if (
      parsed?.location &&
      typeof parsed.location.lat === "number" &&
      typeof parsed.location.lng === "number"
    ) {
      return {
        location: parsed.location,
        method:
          typeof parsed.method === "number"
            ? parsed.method
            : defaultLoc.defaultMethod,
        school: parsed.school === 1 ? 1 : 0,
        reminders: sanitizeReminders(parsed.reminders),
        leadMinutes: sanitizeLeadMinutes(parsed.leadMinutes),
      };
    }
  } catch {
    // Ignore storage errors
  }
  return {
    location: defaultLoc,
    method: defaultLoc.defaultMethod,
    school: 0,
    reminders: { ...DEFAULT_REMINDERS },
    leadMinutes: 0,
  };
}

function getBrowserNotificationPermission(): NotificationPermissionState {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

const GLASS_MODULE_BG: Record<PrayerName, string> = {
  Fajr: "rgba(15, 22, 48, 0.44)",
  Sunrise: "rgba(21, 70, 128, 0.34)",
  Dhuhr: "rgba(14, 59, 118, 0.34)",
  Asr: "rgba(33, 46, 78, 0.42)",
  Maghrib: "rgba(34, 24, 52, 0.44)",
  Isha: "rgba(11, 16, 36, 0.48)",
};

const PHASE_SUBTITLES: Record<PrayerName, string> = {
  Fajr: "Pre-dawn stillness",
  Sunrise: "Morning light",
  Dhuhr: "Clear midday sky",
  Asr: "Golden afternoon",
  Maghrib: "Sunset twilight",
  Isha: "Clear night sky",
};

function PrayerPhaseIcon({
  phase,
  className = "size-5",
}: {
  phase: PrayerName;
  className?: string;
}) {
  switch (phase) {
    case "Fajr":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M15.5 4.8A6.2 6.2 0 1 0 19.6 14.5A5.2 5.2 0 1 1 15.5 4.8Z"
            fill="#e0e7ff"
          />
          <circle cx="7" cy="7" r="1" fill="#fde68a" />
          <path
            d="M4 18.5H20"
            stroke="rgba(255,255,255,0.65)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case "Sunrise":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 4V6.2M5.8 7.5L7.3 9M18.2 7.5L16.7 9"
            stroke="#fde047"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M7 15.5A5 5 0 0 1 17 15.5"
            fill="#facc15"
            stroke="#fde047"
            strokeWidth="1.2"
          />
          <path
            d="M3.5 18H20.5"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "Dhuhr":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4.6" fill="#fde047" />
          <path
            d="M12 2.8V5M12 19V21.2M2.8 12H5M19 12H21.2M5.5 5.5L7 7M17 17L18.5 18.5M18.5 5.5L17 7M7 17L5.5 18.5"
            stroke="#fde047"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case "Asr":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="15" cy="9.5" r="3.8" fill="#fbbf24" />
          <path
            d="M15 3.6V4.8M19.8 6.5L18.9 7.3M20.6 10.5H19.4"
            stroke="#fbbf24"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M7.5 18.2H16.2A3.2 3.2 0 0 0 16.5 11.9A4.4 4.4 0 0 0 8 11.2A3.5 3.5 0 0 0 7.5 18.2Z"
            fill="rgba(255,255,255,0.92)"
          />
        </svg>
      );
    case "Maghrib":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 15A5 5 0 0 1 17 15"
            fill="#fb923c"
          />
          <path
            d="M3.5 17.2H20.5"
            stroke="rgba(255,255,255,0.8)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path
            d="M8.5 20H15.5"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
    case "Isha":
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M14.6 4.4A6.8 6.8 0 1 0 19.8 15.8A5.7 5.7 0 1 1 14.6 4.4Z"
            fill="#f8fafc"
          />
          <circle cx="18.2" cy="6.6" r="1.1" fill="#fde68a" />
          <circle cx="20.4" cy="10.2" r="0.8" fill="#e2e8f0" />
        </svg>
      );
  }
}

export default function PrayerAdhkarView() {
  const initial = React.useMemo(() => loadSettings(), []);
  const [location, setLocation] = React.useState<PrayerLocation>(initial.location);
  const [method, setMethod] = React.useState<number>(initial.method);
  const [school, setSchool] = React.useState<number>(initial.school);
  const [reminders, setReminders] = React.useState<Record<PrayerName, boolean>>(
    initial.reminders
  );
  const [leadMinutes, setLeadMinutes] = React.useState<ReminderLeadMinutes>(
    initial.leadMinutes
  );
  const [notificationPermission, setNotificationPermission] =
    React.useState<NotificationPermissionState>(() =>
      getBrowserNotificationPermission()
    );
  const [selectedDate, setSelectedDate] = React.useState<Date>(() => new Date());
  const [dayData, setDayData] = React.useState<PrayerDayData | null>(null);
  const [todayData, setTodayData] = React.useState<PrayerDayData | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(true);
  const [now, setNow] = React.useState<Date>(() => new Date());
  const firedRemindersRef = React.useRef<Set<string>>(new Set());

  const [skyPreviewPhase, setSkyPreviewPhase] = React.useState<PrayerName | null>(null);
  const [rightTool, setRightTool] = React.useState<"qibla" | "adhkar">("qibla");
  const [showInlineSettings, setShowInlineSettings] = React.useState<boolean>(false);
  const [showLocationsModal, setShowLocationsModal] = React.useState<boolean>(false);
  const [testAlertFeedback, setTestAlertFeedback] = React.useState<boolean>(false);
  const [gpsStatus, setGpsStatus] = React.useState<string>("");
  const [isDetectingGps, setIsDetectingGps] = React.useState<boolean>(false);
  const scheduleSectionRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ location, method, school, reminders, leadMinutes })
      );
    } catch {
      // Ignore storage errors
    }
  }, [location, method, school, reminders, leadMinutes]);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    fetchPrayerDay(selectedDate, location, method, school).then((res) => {
      if (!cancelled) {
        setDayData(res);
        setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedDate, location, method, school]);

  const todayKey = formatDateKey(now);

  React.useEffect(() => {
    let cancelled = false;
    fetchPrayerDay(new Date(), location, method, school).then((res) => {
      if (!cancelled) {
        setTodayData(res);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [todayKey, location, method, school]);

  // Live Browser Push Notification Scheduler
  React.useEffect(() => {
    if (notificationPermission !== "granted" || !todayData) return;
    const nowSec =
      now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();

    for (const prayer of PRAYER_ORDER) {
      if (!reminders[prayer]) continue;
      const prayerSec = parseTimeToSeconds(todayData.timings[prayer]);
      const triggerSec = prayerSec - leadMinutes * 60;
      if (triggerSec < 0) continue;

      if (nowSec >= triggerSec && nowSec < triggerSec + 60) {
        const key = `${todayData.dateKey}|${prayer}|${leadMinutes}`;
        if (firedRemindersRef.current.has(key)) continue;
        firedRemindersRef.current.add(key);

        try {
          const title =
            leadMinutes === 0
              ? `${prayer} Prayer Time`
              : `${prayer} in ${leadMinutes} min`;
          const body = `${location.label} · Scheduled for ${todayData.timings[prayer]}`;
          new Notification(title, {
            body,
            tag: `ic-prayer-${key}`,
          });
        } catch {
          // Ignore browser Notification constructor errors
        }
      }
    }
  }, [now, todayData, reminders, leadMinutes, notificationPermission, location.label]);

  React.useEffect(() => {
    if (!showLocationsModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowLocationsModal(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showLocationsModal]);

  const requestNotificationPermission =
    React.useCallback(async (): Promise<NotificationPermissionState> => {
      if (typeof window === "undefined" || !("Notification" in window)) {
        setNotificationPermission("unsupported");
        return "unsupported";
      }
      try {
        const res = await Notification.requestPermission();
        setNotificationPermission(res);
        return res;
      } catch {
        const current = getBrowserNotificationPermission();
        setNotificationPermission(current);
        return current;
      }
    }, []);

  const sendTestNotification = React.useCallback((): boolean => {
    if (
      typeof window === "undefined" ||
      !("Notification" in window) ||
      Notification.permission !== "granted"
    ) {
      return false;
    }
    try {
      new Notification("Prayer Reminder Enabled", {
        body: `Alerts active for ${location.label}.`,
        tag: "ic-prayer-test",
      });
      setTestAlertFeedback(true);
      window.setTimeout(() => setTestAlertFeedback(false), 2200);
      return true;
    } catch {
      return false;
    }
  }, [location.label]);

  const togglePrayerReminder = (prayer: PrayerName) => {
    const turningOn = !reminders[prayer];
    setReminders((prev) => ({
      ...prev,
      [prayer]: !prev[prayer],
    }));
    if (turningOn && notificationPermission === "default") {
      void requestNotificationPermission();
    }
  };

  const isToday = formatDateKey(selectedDate) === formatDateKey(now);

  const activeState = React.useMemo(() => {
    if (!dayData) return null;
    return computeActivePrayerState(dayData.timings, now);
  }, [dayData, now]);

  const livePhase: PrayerName = activeState?.currentPrayer ?? "Isha";
  const displayPhase: PrayerName = skyPreviewPhase ?? livePhase;
  const isNightPhase =
    displayPhase === "Fajr" ||
    displayPhase === "Maghrib" ||
    displayPhase === "Isha";

  const glassStyle = React.useMemo(
    () => ({
      backgroundColor: GLASS_MODULE_BG[displayPhase],
    }),
    [displayPhase]
  );

  const liveClockLabel = React.useMemo(
    () =>
      now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    [now]
  );

  const shiftDate = (deltaDays: number) => {
    setSelectedDate((prev) => {
      const next = new Date(prev);
      next.setDate(next.getDate() + deltaDays);
      return next;
    });
  };

  const handleCitySelect = (cityId: string) => {
    const city = GLOBAL_CITIES.find((c) => c.id === cityId);
    if (!city) return;
    setGpsStatus("");
    setLocation(city);
    setMethod(city.defaultMethod);
    setShowLocationsModal(false);
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus("Geolocation is unavailable in this browser.");
      return;
    }
    setIsDetectingGps(true);
    setGpsStatus("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsDetectingGps(false);
        setLocation({
          id: "gps",
          label: "Current Location",
          country: `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          defaultMethod: method,
          source: "gps",
        });
        setShowLocationsModal(false);
      },
      () => {
        setIsDetectingGps(false);
        setGpsStatus("Location access denied. Select a city below.");
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
    );
  };

  const activeMethodShort =
    CALCULATION_METHODS.find((m) => m.id === method)?.shortName ??
    "Calculated";

  return (
    <div className="relative min-h-[calc(100svh-64px)] w-full overflow-x-clip text-white">
      {/* Dynamic Full-Bleed Apple-Weather Sky Canvas */}
      <WeatherSkyCanvas phase={displayPhase} />

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto flex w-full max-w-[1060px] flex-col gap-5 px-4 pt-[calc(64px+28px)] pb-10 sm:px-8 sm:pt-[calc(64px+38px)]">
        {/* Centered Open Apple-Weather Hero */}
        <header className="flex flex-col items-center text-center pt-1 pb-2">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/85">
            {location.source === "gps" ? (
              <Navigation className="size-3 fill-current" aria-hidden="true" />
            ) : (
              <MapPin className="size-3" aria-hidden="true" />
            )}
            <span>{location.source === "gps" ? "My Location" : "Prayer Location"}</span>
          </p>

          <button
            type="button"
            onClick={() => setShowLocationsModal(true)}
            className="mt-0.5 rounded-xl px-3 py-0.5 text-[28px] sm:text-[34px] font-medium tracking-tight text-white transition-colors hover:bg-white/10"
            style={{ textShadow: "0 2px 18px rgba(0,0,0,0.18)" }}
            title="Change location"
          >
            {location.label}
          </button>

          {isLoading || !activeState || !dayData ? (
            <div className="mt-2 flex flex-col items-center gap-2.5">
              <div className="h-14 w-44 animate-pulse rounded-2xl bg-white/15" />
              <div className="h-4 w-56 animate-pulse rounded-full bg-white/15" />
            </div>
          ) : (
            <>
              <h1
                className={cn(
                  "mt-1 font-extralight leading-none tracking-[-0.03em] text-white [text-wrap:balance]",
                  !isToday && !skyPreviewPhase
                    ? "text-[34px] sm:text-[52px]"
                    : "text-[50px] sm:text-[72px]"
                )}
                style={{ textShadow: "0 4px 28px rgba(0,0,0,0.22)" }}
              >
                {skyPreviewPhase ?? (isToday ? activeState.currentPrayer : dayData.gregorianLabel)}
              </h1>

              <p className="mt-2.5 text-[16px] sm:text-[18px] font-medium text-white/95 tabular-nums">
                {skyPreviewPhase ? (
                  <span>
                    {PHASE_SUBTITLES[skyPreviewPhase]} ·{" "}
                    <span className="font-semibold">{dayData.timings[skyPreviewPhase]}</span>
                  </span>
                ) : isToday ? (
                  <>
                    {activeState.nextPrayer} at{" "}
                    <span className="font-semibold">{activeState.nextPrayerTime}</span>
                    {" · "}in{" "}
                    <span className="font-semibold">{activeState.remainingText}</span>
                  </>
                ) : (
                  <span>{dayData.hijriLabel}</span>
                )}
              </p>

              <p className="mt-1 text-xs sm:text-sm font-normal text-white/80 tabular-nums">
                {dayData.gregorianLabel} · {dayData.hijriLabel}
              </p>

              {skyPreviewPhase ? (
                <button
                  type="button"
                  onClick={() => setSkyPreviewPhase(null)}
                  className="mt-2.5 inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-3.5 text-xs font-medium text-white backdrop-blur-md transition-colors hover:bg-black/40"
                >
                  <Clock className="size-3.5" />
                  <span>Previewing {skyPreviewPhase} sky · Return to live clock</span>
                </button>
              ) : null}
            </>
          )}
        </header>

        {/* MODULE 1: Apple-Weather Horizontal Prayer Strip */}
        <section
          aria-label="Today's prayer timeline"
          className="rounded-[24px] border border-white/18 px-4 py-3.5 sm:px-5 sm:py-4 backdrop-blur-xl transition-colors duration-700"
          style={glassStyle}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-2.5 text-xs text-white/85">
            <span className="font-medium">
              {PHASE_SUBTITLES[displayPhase]} · {activeMethodShort}
            </span>
            <span className="inline-flex items-center gap-1.5 tabular-nums text-white/80">
              <Clock className="size-3.5 opacity-80" aria-hidden="true" />
              <span>{liveClockLabel} local</span>
            </span>
          </div>

          <div className="mt-3 grid grid-cols-6 gap-1 sm:gap-2">
            {PRAYER_ORDER.map((name) => {
              const isLiveCurrent = isToday && activeState?.currentPrayer === name;
              const isSelectedSky = displayPhase === name;
              const timeVal = dayData?.timings[name] ?? "--:--";

              return (
                <button
                  key={name}
                  type="button"
                  onClick={() =>
                    setSkyPreviewPhase((prev) =>
                      prev === name ? null : name === livePhase && prev === null ? null : name
                    )
                  }
                  className={cn(
                    "group flex min-w-0 flex-col items-center justify-between gap-1.5 sm:gap-2 rounded-2xl px-0.5 py-2 sm:px-1.5 sm:py-2.5 text-center transition-all",
                    isSelectedSky
                      ? "bg-white/20 ring-1 ring-white/35"
                      : "hover:bg-white/10"
                  )}
                  title={`Preview ${name} sky`}
                >
                  <span className="max-w-full truncate text-[11px] sm:text-[12px] font-semibold tracking-tight text-white">
                    {isLiveCurrent ? "Now" : name}
                  </span>
                  <PrayerPhaseIcon
                    phase={name}
                    className="size-5 sm:size-6 transition-transform group-hover:scale-110"
                  />
                  <span className="text-[11.5px] sm:text-[13px] font-medium tabular-nums text-white">
                    {timeVal}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* MODULE GRID: Left = Schedule + Celestial Arc, Right = Qibla / Adhkar */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          {/* LEFT MODULE: Daily Schedule, Celestial Arc & Inline Settings/Reminders */}
          <section
            ref={scheduleSectionRef}
            aria-label="Daily prayer schedule"
            className="lg:col-span-5 flex flex-col rounded-[24px] border border-white/18 p-4 sm:p-5 backdrop-blur-xl transition-colors duration-700"
            style={glassStyle}
          >
            {/* Card Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
                <CalendarDays className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Daily Schedule</span>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                <button
                  type="button"
                  onClick={() => setShowInlineSettings((v) => !v)}
                  aria-expanded={showInlineSettings}
                  aria-label="Toggle prayer settings and reminders"
                  className={cn(
                    "min-h-[32px] inline-flex items-center gap-1.5 rounded-full px-2.5 text-[11px] font-medium transition-colors whitespace-nowrap",
                    showInlineSettings
                      ? "bg-white text-slate-950 font-semibold"
                      : PRAYER_ORDER.some((p) => reminders[p])
                        ? "bg-white/18 text-white hover:bg-white/26"
                        : "text-white/75 hover:bg-white/12 hover:text-white"
                  )}
                >
                  <Bell className="size-3" aria-hidden="true" />
                  <span>
                    {showInlineSettings
                      ? "Done"
                      : PRAYER_ORDER.some((p) => reminders[p])
                        ? `Reminders (${PRAYER_ORDER.filter((p) => reminders[p]).length})`
                        : "Reminders"}
                  </span>
                </button>
                {!isToday ? (
                  <button
                    type="button"
                    onClick={() => setSelectedDate(new Date())}
                    className="min-h-[32px] rounded-full bg-white/15 px-2.5 text-[11px] font-semibold text-white hover:bg-white/25 transition-colors whitespace-nowrap"
                  >
                    Today
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => shiftDate(-1)}
                  aria-label="Previous day"
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-full text-white/80 hover:bg-white/12 hover:text-white transition-colors"
                >
                  <ChevronLeft className="size-4" />
                </button>
                <button
                  type="button"
                  onClick={() => shiftDate(1)}
                  aria-label="Next day"
                  className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-full text-white/80 hover:bg-white/12 hover:text-white transition-colors"
                >
                  <ChevronRight className="size-4" />
                </button>
              </div>
            </div>

            {/* Gregorian & Hijri Date Summary */}
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-xs">
              <span className="font-semibold text-white">
                {dayData?.gregorianLabel ?? "Loading date..."}
              </span>
              <span className="text-white/70">{dayData?.hijriLabel ?? ""}</span>
            </div>

            {/* Solar/Lunar Progression Arc */}
            <div className="mt-2">
              {activeState ? (
                <CelestialArc
                  arcProgress={activeState.arcProgress}
                  passedCount={activeState.passedCount}
                  currentPrayer={activeState.currentPrayer}
                  celestialPhase={displayPhase}
                  nextPrayer={activeState.nextPrayer}
                  windowProgress={activeState.windowProgress}
                  isToday={isToday}
                />
              ) : (
                <div className="h-[88px] w-full animate-pulse rounded-2xl bg-white/10" />
              )}
            </div>

            {/* Apple Weather Style Rows — switches smoothly in-place to 'Remind me' toggles when Settings is open */}
            <div className="mt-1 flex flex-col divide-y divide-white/12" role="list">
              {isLoading || !dayData || !activeState
                ? PRAYER_ORDER.map((name) => (
                    <div
                      key={name}
                      className="flex h-[50px] items-center justify-between gap-3"
                    >
                      <div className="h-4 w-16 animate-pulse rounded bg-white/15" />
                      <div className="h-1.5 flex-1 animate-pulse rounded-full bg-white/15" />
                      <div className="h-4 w-12 animate-pulse rounded bg-white/15" />
                    </div>
                  ))
                : PRAYER_ORDER.map((name, idx) => {
                    const isActive = isToday && activeState.currentPrayer === name;
                    const isPassed =
                      isToday && !isActive && idx < activeState.passedCount - 1;
                    const startTime = dayData.timings[name];
                    const endTime =
                      idx < PRAYER_ORDER.length - 1
                        ? dayData.timings[PRAYER_ORDER[idx + 1]]
                        : dayData.timings.Fajr;
                    const markerPct = Math.round(
                      Math.min(96, Math.max(4, activeState.windowProgress * 100))
                    );
                    const isReminded = reminders[name];

                    return (
                      <div
                        key={name}
                        role="listitem"
                        className={cn(
                          "flex min-h-[50px] w-full items-center gap-2 rounded-xl px-2 transition-colors",
                          isActive ? "bg-white/12" : "hover:bg-white/[0.06]"
                        )}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setSkyPreviewPhase((prev) => (prev === name ? null : name))
                          }
                          className="flex flex-1 min-w-0 items-center gap-1.5 sm:gap-2.5 text-left"
                        >
                          <span
                            className={cn(
                              "w-[54px] sm:w-[64px] shrink-0 text-[14px] sm:text-[15px]",
                              isActive
                                ? "font-semibold text-white"
                                : isPassed
                                  ? "font-medium text-white/72"
                                  : "font-medium text-white/95"
                            )}
                          >
                            {name}
                          </span>

                          <PrayerPhaseIcon phase={name} className="size-4.5 sm:size-5 shrink-0" />

                          <span
                            className={cn(
                              "w-[38px] sm:w-[44px] shrink-0 text-right text-[13px] sm:text-[14px] tabular-nums",
                              isPassed ? "text-white/70" : "text-white/90"
                            )}
                          >
                            {startTime}
                          </span>

                          {!showInlineSettings ? (
                            <>
                              {/* Apple-Weather Temperature-Style Range Bar */}
                              <div className="relative mx-0.5 sm:mx-1 h-[5px] min-w-[24px] flex-1 rounded-full bg-white/15 overflow-visible">
                                {isActive ? (
                                  <>
                                    <div
                                      className="h-full w-full rounded-full"
                                      style={{
                                        background: isNightPhase
                                          ? "linear-gradient(90deg, #6366f1 0%, #93c5fd 55%, #f8fafc 100%)"
                                          : "linear-gradient(90deg, #7dd3fc 0%, #fde047 55%, #fb923c 100%)",
                                      }}
                                    />
                                    <span
                                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-slate-900/40 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                                      style={{ left: `${markerPct}%` }}
                                    />
                                  </>
                                ) : isPassed ? (
                                  <div className="h-full w-full rounded-full bg-white/25" />
                                ) : null}
                              </div>

                              <span
                                className={cn(
                                  "w-[38px] sm:w-[44px] shrink-0 text-right text-[12.5px] sm:text-[13px] tabular-nums",
                                  isActive ? "font-semibold text-white" : "text-white/60"
                                )}
                              >
                                {endTime}
                              </span>
                            </>
                          ) : null}
                        </button>

                        {showInlineSettings ? (
                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={cn(
                                "text-xs transition-colors",
                                isReminded ? "text-white font-medium" : "text-white/75"
                              )}
                            >
                              Remind me
                            </span>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={isReminded}
                              aria-label={`Remind me for ${name}`}
                              onClick={() => togglePrayerReminder(name)}
                              className={cn(
                                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-200",
                                isReminded
                                  ? "border-white bg-white"
                                  : "border-white/35 bg-black/30"
                              )}
                            >
                              <span
                                className={cn(
                                  "pointer-events-none inline-block h-4 w-4 rounded-full transition-transform duration-200",
                                  isReminded
                                    ? "translate-x-6 bg-slate-950"
                                    : "translate-x-1 bg-white/85"
                                )}
                              />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => togglePrayerReminder(name)}
                            aria-pressed={isReminded}
                            aria-label={`Remind me for ${name}`}
                            title={
                              isReminded
                                ? `${name} reminder on`
                                : `Remind me for ${name}`
                            }
                            className={cn(
                              "flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors",
                              isReminded
                                ? "text-white bg-white/20"
                                : "text-white/60 hover:text-white hover:bg-white/12"
                            )}
                          >
                            <Bell className="size-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    );
                  })}
            </div>

            {/* Minimized Inline Settings & Browser Push Controls */}
            {showInlineSettings ? (
              <div className="mt-3 flex flex-col gap-3 border-t border-white/15 pt-3.5">
                {/* Push Permission + Timing Row */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-white/80">
                      Browser Push:
                    </span>
                    {notificationPermission === "default" ? (
                      <button
                        type="button"
                        onClick={() => void requestNotificationPermission()}
                        className="min-h-[28px] rounded-full bg-white px-3 text-[11px] font-semibold text-slate-950 hover:bg-white/90 transition-colors"
                      >
                        Enable
                      </button>
                    ) : notificationPermission === "granted" ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-white">
                          Active
                        </span>
                        <button
                          type="button"
                          onClick={sendTestNotification}
                          className="min-h-[26px] rounded-full border border-white/20 bg-white/10 px-2.5 text-[11px] font-medium text-white hover:bg-white/20 transition-colors"
                        >
                          {testAlertFeedback ? "Sent" : "Test"}
                        </button>
                      </div>
                    ) : (
                      <span className="text-[11px] text-white/60">
                        {notificationPermission === "denied"
                          ? "Blocked in browser"
                          : "Unsupported"}
                      </span>
                    )}
                  </div>

                  {/* Compact Lead Time Pills */}
                  <div
                    className="inline-flex items-center gap-1 rounded-full bg-black/25 p-0.5"
                    role="group"
                    aria-label="Reminder timing"
                  >
                    {([0, 5, 10, 15] as ReminderLeadMinutes[]).map((mins) => (
                      <button
                        key={mins}
                        type="button"
                        onClick={() => setLeadMinutes(mins)}
                        className={cn(
                          "min-h-[26px] rounded-full px-2 text-[11px] font-medium tabular-nums transition-colors",
                          leadMinutes === mins
                            ? "bg-white text-slate-950 font-semibold"
                            : "text-white/70 hover:text-white"
                        )}
                      >
                        {mins === 0 ? "At time" : `-${mins}m`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Compact Calculation & Asr Row */}
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <select
                    id="prayer-method-select"
                    aria-label="Calculation authority"
                    value={method}
                    onChange={(e) => setMethod(Number(e.target.value))}
                    className="h-9 rounded-xl border border-white/18 bg-black/30 px-2.5 text-xs text-white focus:border-white/40 focus:outline-none"
                  >
                    {CALCULATION_METHODS.map((m) => (
                      <option key={m.id} value={m.id} className="bg-zinc-950 text-white">
                        {m.name}
                      </option>
                    ))}
                  </select>

                  <div
                    className="grid grid-cols-2 gap-1 rounded-xl bg-black/25 p-0.5"
                    role="group"
                    aria-label="Asr juristic school"
                  >
                    <button
                      type="button"
                      onClick={() => setSchool(0)}
                      className={cn(
                        "h-8 rounded-lg px-2 text-xs font-medium transition-colors whitespace-nowrap",
                        school === 0
                          ? "bg-white text-slate-950 font-semibold"
                          : "text-white/75 hover:text-white"
                      )}
                    >
                      Standard
                    </button>
                    <button
                      type="button"
                      onClick={() => setSchool(1)}
                      className={cn(
                        "h-8 rounded-lg px-2 text-xs font-medium transition-colors whitespace-nowrap",
                        school === 1
                          ? "bg-white text-slate-950 font-semibold"
                          : "text-white/75 hover:text-white"
                      )}
                    >
                      Hanafi Asr
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </section>

          {/* RIGHT MODULE: Qibla Compass & Daily Adhkar */}
          <section
            aria-label="Qibla compass and Adhkar"
            className="lg:col-span-7 flex flex-col gap-4 rounded-[24px] border border-white/18 p-4 sm:p-5 backdrop-blur-xl transition-colors duration-700"
            style={glassStyle}
          >
            {/* Header Segmented Switch */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
                {rightTool === "qibla" ? "Qibla Compass" : "Daily Adhkar"}
              </span>

              <div
                className="inline-flex rounded-full bg-black/25 p-1"
                role="tablist"
                aria-label="Spiritual tools"
              >
                {(
                  [
                    { id: "qibla", label: "Qibla" },
                    { id: "adhkar", label: "Adhkar" },
                  ] as const
                ).map((item) => {
                  const active = rightTool === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setRightTool(item.id)}
                      className={cn(
                        "min-h-[34px] rounded-full px-4 text-xs font-semibold transition-colors whitespace-nowrap",
                        active
                          ? "bg-white text-slate-950"
                          : "text-white/75 hover:text-white"
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {rightTool === "qibla" ? (
              <QiblaCompass location={location} />
            ) : (
              <AdhkarList />
            )}
          </section>
        </div>

        {/* Floating Apple-Weather Bottom Dock */}
        <div className="sticky bottom-4 z-30 mx-auto mt-2 flex w-full max-w-[420px] items-center justify-between gap-2 sm:gap-3 px-0.5 sm:px-1">
          {/* Left Circular Button: Toggle Inline Settings & Reminders */}
          <button
            type="button"
            onClick={() => {
              setShowInlineSettings((prev) => {
                const next = !prev;
                if (next) {
                  scheduleSectionRef.current?.scrollIntoView({
                    behavior: "smooth",
                    block: "nearest",
                  });
                }
                return next;
              });
            }}
            aria-label="Prayer settings and reminders"
            aria-expanded={showInlineSettings}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full border backdrop-blur-xl shadow-lg transition-colors",
              showInlineSettings
                ? "border-white bg-white text-slate-950"
                : "border-white/20 bg-slate-950/45 text-white hover:bg-slate-950/65"
            )}
          >
            <Settings2 className="size-4" />
          </button>

          {/* Center Frosted Glass Pill: Live Clock Sync + 6 Prayer Sky Dots */}
          <div
            className="flex h-11 items-center gap-1.5 sm:gap-2 rounded-full border border-white/20 bg-slate-950/45 px-2.5 sm:px-3.5 backdrop-blur-xl shadow-lg"
            role="group"
            aria-label="Prayer sky clock phase"
          >
            <button
              type="button"
              onClick={() => setSkyPreviewPhase(null)}
              aria-label="Sync sky to live clock"
              title={
                skyPreviewPhase
                  ? "Return to live clock sky"
                  : `Synced to live clock (${livePhase})`
              }
              className={cn(
                "flex h-7 w-7 items-center justify-center rounded-full transition-colors",
                skyPreviewPhase === null
                  ? "bg-white/20 text-white"
                  : "text-white/60 hover:text-white"
              )}
            >
              <Navigation
                className={cn(
                  "size-3.5",
                  skyPreviewPhase === null ? "fill-current" : ""
                )}
              />
            </button>

            <div className="flex items-center gap-1.5 px-1">
              {PRAYER_ORDER.map((phase) => {
                const isSelected = displayPhase === phase;
                const isLive = livePhase === phase;
                return (
                  <button
                    key={phase}
                    type="button"
                    onClick={() =>
                      setSkyPreviewPhase((prev) =>
                        prev === phase ? null : phase === livePhase && prev === null ? null : phase
                      )
                    }
                    aria-label={`${phase} sky${isLive ? " (current prayer)" : ""}`}
                    title={`${phase}${isLive ? " (Now)" : ""}`}
                    className="flex h-6 w-4 items-center justify-center"
                  >
                    <span
                      className={cn(
                        "block rounded-full transition-all",
                        isSelected
                          ? "h-2.5 w-2.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                          : isLive
                            ? "h-2 w-2 bg-amber-300/80"
                            : "h-1.5 w-1.5 bg-white/40 hover:bg-white/75"
                      )}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Circular Button: Locations & GPS */}
          <button
            type="button"
            onClick={() => setShowLocationsModal((prev) => !prev)}
            aria-label="Choose city or use GPS"
            aria-expanded={showLocationsModal}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-slate-950/45 text-white backdrop-blur-xl shadow-lg transition-colors hover:bg-slate-950/65"
          >
            <MapPin className="size-4" />
          </button>
        </div>
      </div>

      {/* Frosted Modal Sheet for Locations */}
      {showLocationsModal ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setShowLocationsModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Select location"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[480px] rounded-[26px] border border-white/20 bg-zinc-950/92 p-5 text-white shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-white/12 pb-3">
              <h2 className="text-base font-semibold">Prayer Locations</h2>
              <button
                type="button"
                onClick={() => setShowLocationsModal(false)}
                aria-label="Close dialog"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white/80 hover:bg-white/20 hover:text-white transition-colors"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleUseGps}
                disabled={isDetectingGps}
                className="min-h-[44px] w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-slate-950 hover:bg-white/90 transition-colors"
              >
                <LocateFixed className="size-4" />
                <span>
                  {isDetectingGps
                    ? "Detecting GPS location..."
                    : "Use My Current Location"}
                </span>
              </button>

              {gpsStatus ? (
                <p className="text-xs text-amber-300">{gpsStatus}</p>
              ) : null}

              <div className="grid max-h-[300px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                {GLOBAL_CITIES.map((city) => {
                  const selected =
                    location.source === "city" && location.id === city.id;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => handleCitySelect(city.id)}
                      className={cn(
                        "flex min-h-[44px] items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors",
                        selected
                          ? "border-white/40 bg-white/18 font-semibold text-white"
                          : "border-white/10 bg-white/[0.04] text-white/85 hover:bg-white/[0.1]"
                      )}
                    >
                      <span>{city.label}</span>
                      <span className="text-xs text-white/72">
                        {city.country}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
