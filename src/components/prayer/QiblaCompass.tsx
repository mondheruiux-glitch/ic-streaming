import * as React from "react";
import { Compass, Info, RotateCw } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  calculateDistanceToMakkahKm,
  calculateQiblaBearing,
  getCardinalLabel,
  normalizeDegrees,
  type PrayerLocation,
} from "../../lib/prayer-engine";

interface QiblaCompassProps {
  location: PrayerLocation;
}

type SensorMode = "manual" | "live" | "calibrating";

interface DeviceOrientationWithWebkit extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
  webkitCompassAccuracy?: number;
}

function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  return ((toDeg - fromDeg + 540) % 360) - 180;
}

export default function QiblaCompass({ location }: QiblaCompassProps) {
  const uid = React.useId().replace(/:/g, "");
  const qiblaBearing = React.useMemo(
    () => calculateQiblaBearing(location.lat, location.lng),
    [location.lat, location.lng]
  );
  const distanceKm = React.useMemo(
    () => calculateDistanceToMakkahKm(location.lat, location.lng),
    [location.lat, location.lng]
  );

  const [sensorMode, setSensorMode] = React.useState<SensorMode>("manual");
  const [deviceHeading, setDeviceHeading] = React.useState<number>(0);
  const [manualHeading, setManualHeading] = React.useState<number>(() =>
    Math.round(normalizeDegrees(qiblaBearing - 28))
  );
  const [sensorAccuracyLow, setSensorAccuracyLow] =
    React.useState<boolean>(false);
  const [sensorMessage, setSensorMessage] = React.useState<string>("");
  const [showInfo, setShowInfo] = React.useState<boolean>(false);

  // Continuous unwrapped smooth dial rotation + centered velocity scaling
  const targetHeading = sensorMode === "manual" ? manualHeading : deviceHeading;
  const relativeAngle = normalizeDegrees(qiblaBearing - targetHeading);
  const angularDelta =
    relativeAngle > 180 ? 360 - relativeAngle : relativeAngle;
  const isCalibrating =
    sensorMode === "calibrating" ||
    (sensorMode === "live" && sensorAccuracyLow);
  const isAligned = !isCalibrating && angularDelta <= 5;

  const [smoothDialDeg, setSmoothDialDeg] = React.useState<number>(
    () => -targetHeading
  );
  const [smoothScale, setSmoothScale] = React.useState<number>(1);
  const smoothDialRef = React.useRef<number>(-targetHeading);
  const targetDialRef = React.useRef<number>(-targetHeading);
  const smoothScaleRef = React.useRef<number>(1);
  const smoothedSpeedRef = React.useRef<number>(0);
  const isAlignedRef = React.useRef<boolean>(isAligned);
  const hasAbsoluteRef = React.useRef<boolean>(false);
  const receivedReadingRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    targetDialRef.current = -targetHeading;
  }, [targetHeading]);

  React.useEffect(() => {
    isAlignedRef.current = isAligned;
  }, [isAligned]);

  React.useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      smoothDialRef.current = targetDialRef.current;
      smoothScaleRef.current = 1;
      setSmoothDialDeg(targetDialRef.current);
      setSmoothScale(1);
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTime) / 1000));
      lastTime = now;

      const currentWrapped = normalizeDegrees(smoothDialRef.current);
      const desiredWrapped = normalizeDegrees(targetDialRef.current);
      const delta = shortestAngleDelta(currentWrapped, desiredWrapped);

      let stepDelta = 0;
      if (Math.abs(delta) > 0.03) {
        const alpha = 1 - Math.exp(-dt * 14);
        stepDelta = delta * alpha;
        // Clamp per-frame angular velocity so rapid sensor bursts remain stable
        const maxStep = 420 * dt;
        if (Math.abs(stepDelta) > maxStep) {
          stepDelta = Math.sign(stepDelta) * maxStep;
        }
        smoothDialRef.current += stepDelta;
        setSmoothDialDeg(smoothDialRef.current);
      } else if (Math.abs(delta) > 0.001) {
        stepDelta = delta;
        smoothDialRef.current += delta;
        setSmoothDialDeg(smoothDialRef.current);
      }

      // Smooth angular-speed envelope drives centered tactile scaling
      const instantSpeed = Math.abs(stepDelta) / dt;
      const speedAlpha = 1 - Math.exp(-dt * 12);
      smoothedSpeedRef.current +=
        (instantSpeed - smoothedSpeedRef.current) * speedAlpha;

      const motionCompression = Math.min(0.048, smoothedSpeedRef.current / 1450);
      const settleBoost =
        isAlignedRef.current && smoothedSpeedRef.current < 12 ? 0.022 : 0;
      const desiredScale = 1 - motionCompression + settleBoost;

      const scaleDelta = desiredScale - smoothScaleRef.current;
      if (Math.abs(scaleDelta) > 0.0004) {
        const scaleAlpha = 1 - Math.exp(-dt * 10);
        smoothScaleRef.current += scaleDelta * scaleAlpha;
        setSmoothScale(smoothScaleRef.current);
      } else if (Math.abs(scaleDelta) > 0.00005) {
        smoothScaleRef.current = desiredScale;
        setSmoothScale(desiredScale);
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  React.useEffect(() => {
    if (sensorMode === "manual") {
      setManualHeading(Math.round(normalizeDegrees(qiblaBearing - 28)));
    }
  }, [qiblaBearing, sensorMode]);

  React.useEffect(() => {
    if (sensorMode === "manual") return;

    hasAbsoluteRef.current = false;
    receivedReadingRef.current = false;

    const extractHeading = (
      rawEvent: Event,
      isAbsoluteChannel: boolean
    ): { heading: number | null; lowAccuracy: boolean } => {
      const event = rawEvent as DeviceOrientationWithWebkit;

      if (typeof event.webkitCompassHeading === "number") {
        const lowAcc =
          typeof event.webkitCompassAccuracy === "number" &&
          (event.webkitCompassAccuracy < 0 || event.webkitCompassAccuracy > 25);
        return { heading: event.webkitCompassHeading, lowAccuracy: lowAcc };
      }

      if (typeof event.alpha === "number") {
        if (!isAbsoluteChannel && hasAbsoluteRef.current) {
          return { heading: null, lowAccuracy: false };
        }
        const screenAngle =
          typeof window.screen?.orientation?.angle === "number"
            ? window.screen.orientation.angle
            : 0;
        const computed = normalizeDegrees(360 - event.alpha + screenAngle);
        const lowAcc = !isAbsoluteChannel && event.absolute !== true;
        return { heading: computed, lowAccuracy: lowAcc };
      }

      return { heading: null, lowAccuracy: false };
    };

    const handleAbsolute = (rawEvent: Event) => {
      const { heading, lowAccuracy } = extractHeading(rawEvent, true);
      if (heading !== null && !Number.isNaN(heading)) {
        hasAbsoluteRef.current = true;
        receivedReadingRef.current = true;
        setSensorAccuracyLow(lowAccuracy);
        setDeviceHeading(normalizeDegrees(heading));
        setSensorMode((prev) => (prev === "calibrating" ? "live" : prev));
      }
    };

    const handleRelative = (rawEvent: Event) => {
      const { heading, lowAccuracy } = extractHeading(rawEvent, false);
      if (heading !== null && !Number.isNaN(heading)) {
        receivedReadingRef.current = true;
        setSensorAccuracyLow(lowAccuracy);
        setDeviceHeading(normalizeDegrees(heading));
        setSensorMode((prev) => (prev === "calibrating" ? "live" : prev));
      }
    };

    window.addEventListener("deviceorientationabsolute", handleAbsolute, true);
    window.addEventListener("deviceorientation", handleRelative, true);

    const noSignalTimer = window.setTimeout(() => {
      if (!receivedReadingRef.current) {
        setSensorMessage(
          "No live compass sensor detected on this device. Drag the dial slider below."
        );
        setSensorMode("manual");
      }
    }, 2400);

    return () => {
      window.clearTimeout(noSignalTimer);
      window.removeEventListener(
        "deviceorientationabsolute",
        handleAbsolute,
        true
      );
      window.removeEventListener("deviceorientation", handleRelative, true);
    };
  }, [sensorMode]);

  const enableLiveCompass = async () => {
    setSensorMessage("");
    const orientationApi = window.DeviceOrientationEvent as unknown as {
      requestPermission?: () => Promise<"granted" | "denied">;
    };

    if (
      typeof window === "undefined" ||
      !("DeviceOrientationEvent" in window)
    ) {
      setSensorMessage(
        "Compass sensor unavailable here. Drag the dial slider below to rotate."
      );
      setSensorMode("manual");
      return;
    }

    try {
      if (typeof orientationApi?.requestPermission === "function") {
        const result = await orientationApi.requestPermission();
        if (result !== "granted") {
          setSensorMessage(
            "Compass permission was declined. Use the manual dial below."
          );
          setSensorMode("manual");
          return;
        }
      }
      setSensorMode("calibrating");
      setSensorAccuracyLow(true);
    } catch {
      setSensorMessage(
        "Could not access motion sensors. Use the manual dial below."
      );
      setSensorMode("manual");
    }
  };

  const bearingRounded = Math.round(qiblaBearing);
  const cardinal = getCardinalLabel(qiblaBearing);

  const ticks = React.useMemo(() => {
    return Array.from({ length: 72 }, (_, idx) => {
      const deg = idx * 5;
      const isMajor = deg % 30 === 0;
      const isCardinal = deg % 90 === 0;
      return { deg, isMajor, isCardinal };
    });
  }, []);

  const qiblaMarkerRad = ((qiblaBearing - 90) * Math.PI) / 180;
  const markerR = 88;
  const markerX = 140 + markerR * Math.cos(qiblaMarkerRad);
  const markerY = 140 + markerR * Math.sin(qiblaMarkerRad);
  const needleEndR = 82;
  const needleEndX = 140 + needleEndR * Math.cos(qiblaMarkerRad);
  const needleEndY = 140 + needleEndR * Math.sin(qiblaMarkerRad);

  return (
    <div className="flex w-full flex-col gap-5">
      {/* Header Readout */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-zinc-400">
            Direction to Makkah
          </p>
          <h3 className="mt-1 text-3xl sm:text-4xl font-semibold tracking-tight text-white tabular-nums">
            {isAligned ? "Aligned" : `${bearingRounded}° ${cardinal}`}
          </h3>
          <p className="mt-1 text-sm text-zinc-300">
            {isCalibrating
              ? "Calibrating compass..."
              : isAligned
                ? "You're facing Makkah."
                : `${location.label} · ${distanceKm.toLocaleString()} km away`}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              setSensorMode((prev) =>
                prev === "calibrating" ? "manual" : "calibrating"
              )
            }
            aria-label="Toggle calibration guide"
            title="Calibration guide"
            className={cn(
              "min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border transition-colors",
              isCalibrating
                ? "border-white/50 bg-white/18 text-white"
                : "border-white/15 bg-black/35 text-zinc-300 hover:bg-black/55 hover:text-white"
            )}
          >
            <RotateCw className="size-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowInfo((v) => !v)}
            aria-expanded={showInfo}
            aria-label="Qibla calculation info"
            className={cn(
              "min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-full border transition-colors",
              showInfo
                ? "border-white/50 bg-white/18 text-white"
                : "border-white/15 bg-black/35 text-zinc-300 hover:bg-black/55 hover:text-white"
            )}
          >
            <Info className="size-4" />
          </button>
        </div>
      </div>

      {showInfo ? (
        <p className="rounded-2xl border border-white/12 bg-black/45 px-4 py-3 text-xs leading-relaxed text-zinc-300">
          Calculated via great-circle azimuth from {location.label} (
          {location.lat.toFixed(2)}°, {location.lng.toFixed(2)}°) to the Holy
          Kaaba (21.42° N, 39.83° E).
        </p>
      ) : null}

      {/* Centered Obsidian Monochrome Circular Compass Dial */}
      <div className="relative mx-auto flex w-full flex-col items-center justify-center py-2">
        <div
          className={cn(
            "relative flex h-[232px] w-[232px] min-[375px]:h-[252px] min-[375px]:w-[252px] sm:h-[272px] sm:w-[272px] items-center justify-center rounded-full transition-shadow duration-500 will-change-transform",
            isAligned
              ? "shadow-[0_0_54px_-6px_rgba(255,255,255,0.36)]"
              : "shadow-[0_18px_40px_-14px_rgba(0,0,0,0.75)]"
          )}
          style={{
            transform: `scale(${smoothScale.toFixed(4)})`,
            transformOrigin: "center center",
          }}
        >
          <svg
            viewBox="0 0 280 280"
            className="h-full w-full select-none"
            role="img"
            aria-label={`Qibla compass pointing ${bearingRounded} degrees ${cardinal}`}
          >
            <defs>
              <radialGradient id={`${uid}-obsidian-face`} cx="50%" cy="42%" r="60%">
                <stop offset="0%" stopColor="#1c1c21" />
                <stop offset="68%" stopColor="#0b0b0e" />
                <stop offset="100%" stopColor="#040406" />
              </radialGradient>
              <linearGradient
                id={`${uid}-needle-grad`}
                x1="140"
                y1="140"
                x2={needleEndX}
                y2={needleEndY}
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
                <stop offset="55%" stopColor="#e4e4e7" stopOpacity="0.82" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="1" />
              </linearGradient>
              <clipPath id={`${uid}-kaaba-clip`}>
                <rect x="-12" y="-12" width="24" height="24" rx="5" />
              </clipPath>
              <linearGradient
                id={`${uid}-kaaba-gold`}
                x1="-12"
                y1="0"
                x2="12"
                y2="0"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#b99235" />
                <stop offset="48%" stopColor="#d9b44a" />
                <stop offset="100%" stopColor="#b58d30" />
              </linearGradient>
              <filter
                id={`${uid}-kaaba-shadow`}
                x="-40%"
                y="-40%"
                width="180%"
                height="180%"
              >
                <feDropShadow
                  dx="0"
                  dy="2"
                  stdDeviation="2.2"
                  floodColor="#000000"
                  floodOpacity="0.65"
                />
              </filter>
            </defs>

            {/* Outer Obsidian Bezel */}
            <circle
              cx="140"
              cy="140"
              r="129"
              fill="#070709"
              fillOpacity="0.82"
              stroke={
                isAligned
                  ? "rgba(255, 255, 255, 0.92)"
                  : "rgba(255, 255, 255, 0.2)"
              }
              strokeWidth={isAligned ? "2.2" : "1.2"}
              className="transition-colors duration-300"
            />

            {/* Top 12 o'clock alignment chevron */}
            <polygon
              points="140,3.5 133.5,14.5 146.5,14.5"
              fill={isAligned ? "#ffffff" : "rgba(255, 255, 255, 0.52)"}
              className="transition-colors duration-200"
            />

            {/* Smooth-Rotating Dial */}
            <g
              style={{
                transform: `rotate(${smoothDialDeg.toFixed(3)}deg)`,
                transformOrigin: "140px 140px",
              }}
            >
              {/* Inner Obsidian Plate */}
              <circle
                cx="140"
                cy="140"
                r="104"
                fill={`url(#${uid}-obsidian-face)`}
                stroke="rgba(255, 255, 255, 0.1)"
                strokeWidth="1"
              />

              {/* Precision Concentric Hairline */}
              <circle
                cx="140"
                cy="140"
                r="74"
                fill="none"
                stroke="rgba(255, 255, 255, 0.07)"
                strokeWidth="0.9"
                strokeDasharray="2 5"
              />

              {/* 72 Degree Ticks */}
              {ticks.map(({ deg, isMajor, isCardinal }) => {
                const rad = ((deg - 90) * Math.PI) / 180;
                const rOuter = 124;
                const rInner = isCardinal ? 109 : isMajor ? 113.5 : 118.5;
                return (
                  <line
                    key={deg}
                    x1={140 + rInner * Math.cos(rad)}
                    y1={140 + rInner * Math.sin(rad)}
                    x2={140 + rOuter * Math.cos(rad)}
                    y2={140 + rOuter * Math.sin(rad)}
                    stroke={
                      isCardinal
                        ? "rgba(255, 255, 255, 0.9)"
                        : isMajor
                          ? "rgba(255, 255, 255, 0.42)"
                          : "rgba(255, 255, 255, 0.16)"
                    }
                    strokeWidth={isCardinal ? "1.6" : "1"}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* Cardinal Letters (kept upright during dial rotation) */}
              {[
                { label: "N", deg: 0 },
                { label: "E", deg: 90 },
                { label: "S", deg: 180 },
                { label: "W", deg: 270 },
              ].map(({ label, deg }) => {
                const rad = ((deg - 90) * Math.PI) / 180;
                const r = 93;
                const x = 140 + r * Math.cos(rad);
                const y = 140 + r * Math.sin(rad);
                return (
                  <text
                    key={label}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={
                      label === "N"
                        ? "#ffffff"
                        : "rgba(255, 255, 255, 0.62)"
                    }
                    fontSize="11.5"
                    fontWeight={label === "N" ? "700" : "600"}
                    letterSpacing="0.06em"
                    style={{
                      transform: `rotate(${(-smoothDialDeg).toFixed(3)}deg)`,
                      transformOrigin: `${x}px ${y}px`,
                    }}
                  >
                    {label}
                  </text>
                );
              })}

              {/* Luminous Monochrome Qibla Ray */}
              <line
                x1="140"
                y1="140"
                x2={needleEndX}
                y2={needleEndY}
                stroke={
                  isCalibrating
                    ? "rgba(255, 255, 255, 0.22)"
                    : `url(#${uid}-needle-grad)`
                }
                strokeWidth={isAligned ? "2.6" : "2.1"}
                strokeLinecap="round"
              />

              {/* Obsidian Center Hub */}
              <circle
                cx="140"
                cy="140"
                r="6.5"
                fill="#09090b"
                stroke={
                  isCalibrating
                    ? "rgba(255, 255, 255, 0.3)"
                    : "rgba(255, 255, 255, 0.85)"
                }
                strokeWidth="1.5"
              />
              <circle
                cx="140"
                cy="140"
                r="2.4"
                fill={isCalibrating ? "rgba(255,255,255,0.4)" : "#ffffff"}
              />

              {/* Makkah Kaaba Glyph */}
              <g
                transform={`translate(${markerX}, ${markerY}) rotate(${(-smoothDialDeg).toFixed(3)})`}
                filter={`url(#${uid}-kaaba-shadow)`}
              >
                {isAligned ? (
                  <circle
                    cx="0"
                    cy="0"
                    r="17.5"
                    fill="rgba(217, 180, 74, 0.22)"
                  />
                ) : null}
                <g clipPath={`url(#${uid}-kaaba-clip)`}>
                  <rect
                    x="-12"
                    y="-12"
                    width="24"
                    height="24"
                    rx="5"
                    fill={isCalibrating ? "#3f3f46" : "#151517"}
                  />
                  {/* Flush edge-to-edge gold Kiswah band */}
                  <rect
                    x="-12"
                    y="-6.2"
                    width="24"
                    height="3.2"
                    fill={
                      isCalibrating
                        ? "#a1a1aa"
                        : `url(#${uid}-kaaba-gold)`
                    }
                  />
                </g>
                <rect
                  x="-12"
                  y="-12"
                  width="24"
                  height="24"
                  rx="5"
                  fill="none"
                  stroke={
                    isAligned
                      ? "rgba(217, 180, 74, 0.78)"
                      : "rgba(255, 255, 255, 0.16)"
                  }
                  strokeWidth={isAligned ? "1.3" : "0.9"}
                />
              </g>
            </g>
          </svg>

          {/* Figure-8 Calibration Overlay */}
          {isCalibrating ? (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center rounded-full bg-black/55 px-10 text-center backdrop-blur-[2px]">
              <svg
                width="44"
                height="24"
                viewBox="0 0 44 24"
                fill="none"
                aria-hidden="true"
                className="mb-2 text-white"
              >
                <path
                  d="M12.5 5.5C8.5 5.5 5.5 8.4 5.5 12C5.5 15.6 8.5 18.5 12.5 18.5C17.2 18.5 20.4 13.8 22 12C23.6 10.2 26.8 5.5 31.5 5.5C35.5 5.5 38.5 8.4 38.5 12C38.5 15.6 35.5 18.5 31.5 18.5C26.8 18.5 23.6 13.8 22 12C20.4 10.2 17.2 5.5 12.5 5.5Z"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <p className="text-sm font-medium leading-snug text-white">
                Move your phone in a figure of eight
              </p>
            </div>
          ) : null}
        </div>

        {/* Instruction Caption & Accuracy Status */}
        <p className="mt-3 max-w-xs text-center text-xs leading-relaxed text-zinc-300">
          {isCalibrating
            ? "Keep away from magnets and metal cases while calibrating."
            : "Keep your device flat. The obsidian dial glides smoothly as you turn."}
        </p>

        <div className="mt-2 flex items-center gap-2 text-xs font-medium text-zinc-200">
          <span
            aria-hidden="true"
            className={cn(
              "inline-block h-2 w-2 rounded-full",
              isAligned
                ? "bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]"
                : sensorMode === "live"
                  ? "bg-zinc-200"
                  : "bg-zinc-400"
            )}
          />
          <span>
            {isCalibrating
              ? "Compass accuracy low"
              : sensorMode === "live"
                ? "Live DeviceOrientation active"
                : "Manual rotation preview"}
          </span>
        </div>
      </div>

      {/* Sensor & Preview Controls */}
      <div className="flex flex-col gap-3">
        {sensorMode === "manual" ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs text-zinc-300">
              <label htmlFor="qibla-manual-heading">Rotate compass dial</label>
              <span className="tabular-nums font-semibold text-white">
                {Math.round(targetHeading)}° {getCardinalLabel(targetHeading)}
              </span>
            </div>
            <input
              id="qibla-manual-heading"
              type="range"
              min={0}
              max={359}
              value={Math.round(manualHeading)}
              onChange={(e) => setManualHeading(Number(e.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/18 accent-white"
            />
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={
              sensorMode === "manual"
                ? enableLiveCompass
                : () => setSensorMode("manual")
            }
            className="min-h-[44px] flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-zinc-200 whitespace-nowrap"
          >
            <Compass className="size-4" />
            <span>
              {sensorMode === "manual"
                ? "Enable Live Compass"
                : "Use Manual Dial"}
            </span>
          </button>

          {sensorMode === "manual" ? (
            <button
              type="button"
              onClick={() => setManualHeading(bearingRounded)}
              className="min-h-[44px] inline-flex items-center justify-center rounded-2xl border border-white/18 bg-black/40 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-black/60 whitespace-nowrap"
            >
              Snap to Qibla
            </button>
          ) : null}
        </div>

        {sensorMessage ? (
          <p className="text-xs text-zinc-300">{sensorMessage}</p>
        ) : null}
      </div>
    </div>
  );
}
