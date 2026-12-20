import * as React from "react";
import { PRAYER_ORDER, type PrayerName } from "../../lib/prayer-engine";

interface CelestialArcProps {
  arcProgress: number;
  passedCount: number;
  currentPrayer: PrayerName;
  celestialPhase: PrayerName;
  nextPrayer: PrayerName;
  windowProgress: number;
  isToday: boolean;
}

interface ArcPalette {
  start: string;
  mid: string;
  end: string;
  orb: string;
  areaTop: string;
  approachRing: string;
}

const ARC_PALETTES: Record<PrayerName, ArcPalette> = {
  Fajr: {
    start: "#818cf8",
    mid: "#f9a8d4",
    end: "#fde68a",
    orb: "#fde68a",
    areaTop: "#a5b4fc",
    approachRing: "#f9a8d4",
  },
  Sunrise: {
    start: "#7dd3fc",
    mid: "#fef08a",
    end: "#ffffff",
    orb: "#fef08a",
    areaTop: "#fde68a",
    approachRing: "#fde047",
  },
  Dhuhr: {
    start: "#bae6fd",
    mid: "#fde047",
    end: "#ffffff",
    orb: "#fde68a",
    areaTop: "#fde047",
    approachRing: "#fde68a",
  },
  Asr: {
    start: "#fde68a",
    mid: "#fbbf24",
    end: "#fb923c",
    orb: "#fbbf24",
    areaTop: "#fb923c",
    approachRing: "#fdba74",
  },
  Maghrib: {
    start: "#fb923c",
    mid: "#f472b6",
    end: "#c4b5fd",
    orb: "#fdba74",
    areaTop: "#f472b6",
    approachRing: "#f472b6",
  },
  Isha: {
    start: "#6366f1",
    mid: "#a5b4fc",
    end: "#f8fafc",
    orb: "#e0e7ff",
    areaTop: "#818cf8",
    approachRing: "#a5b4fc",
  },
};

const P0 = { x: 10, y: 88 };
const P1 = { x: 320, y: -14 };
const P2 = { x: 630, y: 88 };

function pointOnQuad(t: number): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * P0.x + 2 * u * t * P1.x + t * t * P2.x,
    y: u * u * P0.y + 2 * u * t * P1.y + t * t * P2.y,
  };
}

function buildPartialArcPath(progress: number): {
  strokePath: string;
  areaPath: string;
  endPoint: { x: number; y: number };
} {
  const clamped = Math.max(0.015, Math.min(1, progress));
  const steps = 48;
  const pts: Array<{ x: number; y: number }> = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = (clamped * i) / steps;
    pts.push(pointOnQuad(t));
  }
  const strokePath = pts
    .map(
      (pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
    )
    .join(" ");
  const last = pts[pts.length - 1];
  const areaPath = `${strokePath} L ${last.x.toFixed(1)} ${P0.y} L ${P0.x} ${P0.y} Z`;
  return { strokePath, areaPath, endPoint: last };
}

export default function CelestialArc({
  arcProgress,
  passedCount,
  currentPrayer,
  celestialPhase,
  nextPrayer,
  windowProgress,
  isToday,
}: CelestialArcProps) {
  const uid = React.useId().replace(/:/g, "");
  const palette = ARC_PALETTES[celestialPhase];
  const progress = isToday ? Math.max(0.02, Math.min(1, arcProgress)) : 0;
  const clampedWindow = Math.max(0, Math.min(1, windowProgress));
  const isApproachingNext = isToday && clampedWindow >= 0.72;
  // Subtle cadence smoothly accelerates from calm 4.2s to 2.2s as next prayer approaches
  const pulseDurationSec = isToday
    ? (4.2 - clampedWindow * 2.0).toFixed(2)
    : "4.20";

  const activePoint = pointOnQuad(progress);
  const fullPath = `M ${P0.x} ${P0.y} Q ${P1.x} ${P1.y} ${P2.x} ${P2.y}`;
  const elapsed = isToday ? buildPartialArcPath(progress) : null;

  const stops = PRAYER_ORDER.map((name, idx) => {
    const t = idx / (PRAYER_ORDER.length - 1);
    const pt = pointOnQuad(t);
    const passed = isToday && idx < passedCount;
    const isCurrent = isToday && name === currentPrayer;
    const isNextTarget = isToday && name === nextPrayer;
    return { name, pt, passed, isCurrent, isNextTarget };
  });

  return (
    <div
      className="relative w-full select-none py-1"
      aria-hidden="true"
      style={
        {
          "--celestial-pulse-duration": `${pulseDurationSec}s`,
        } as React.CSSProperties
      }
    >
      <svg
        viewBox="0 0 640 104"
        className="w-full h-[84px] sm:h-[100px] overflow-visible"
        fill="none"
      >
        <defs>
          {/* Subtle fading horizon line */}
          <linearGradient id={`${uid}-horizon`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="20%" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="80%" stopColor="#ffffff" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Celestial-state-adaptive luminous prayer arc gradient */}
          <linearGradient id={`${uid}-arc`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={palette.start} stopOpacity="0.9" />
            <stop offset="50%" stopColor={palette.mid} stopOpacity="0.98" />
            <stop offset="100%" stopColor={palette.end} stopOpacity="1" />
          </linearGradient>

          {/* Soft glow trail under elapsed arc */}
          <linearGradient id={`${uid}-area`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.areaTop} stopOpacity="0.24" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>

          {/* Traveling shimmer light packet */}
          <linearGradient id={`${uid}-beam`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="100%" stopColor={palette.mid} stopOpacity="0.95" />
          </linearGradient>

          <filter
            id={`${uid}-active-glow`}
            x="-120%"
            y="-120%"
            width="340%"
            height="340%"
          >
            <feGaussianBlur stdDeviation="4.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter
            id={`${uid}-line-aura`}
            x="-20%"
            y="-40%"
            width="140%"
            height="180%"
          >
            <feGaussianBlur stdDeviation="3.2" />
          </filter>
        </defs>

        {/* Horizon baseline */}
        <line
          x1={P0.x}
          y1={P0.y}
          x2={P2.x}
          y2={P0.y}
          stroke={`url(#${uid}-horizon)`}
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Soft atmospheric area glow under elapsed curve */}
        {elapsed ? (
          <path d={elapsed.areaPath} fill={`url(#${uid}-area)`} />
        ) : null}

        {/* Upcoming dotted trajectory with gentle motion */}
        <path
          d={fullPath}
          stroke="rgba(255, 255, 255, 0.3)"
          strokeWidth="2"
          strokeDasharray="1.5 8.5"
          strokeLinecap="round"
          className="celestial-dots-drift"
        />

        {/* Subtle pulsing outer aura along elapsed prayer arc */}
        {elapsed ? (
          <path
            d={elapsed.strokePath}
            stroke={`url(#${uid}-arc)`}
            strokeWidth="6.5"
            strokeLinecap="round"
            filter={`url(#${uid}-line-aura)`}
            className="celestial-arc-pulse"
          />
        ) : null}

        {/* Crisp luminous elapsed curve */}
        {elapsed ? (
          <path
            d={elapsed.strokePath}
            stroke={`url(#${uid}-arc)`}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        ) : null}

        {/* Animated light beam gliding along elapsed curve */}
        {elapsed ? (
          <path
            d={elapsed.strokePath}
            pathLength={100}
            stroke={`url(#${uid}-beam)`}
            strokeWidth="3"
            strokeDasharray="18 120"
            strokeLinecap="round"
            className="celestial-beam-flow"
            style={{
              animationDuration: `${Math.max(2.1, Number(pulseDurationSec) * 0.95).toFixed(2)}s`,
            }}
          />
        ) : null}

        {/* Prayer stop milestone dots along the curve */}
        {stops.map((stop) => (
          <g key={stop.name}>
            {stop.isCurrent ? (
              <circle
                cx={stop.pt.x}
                cy={stop.pt.y}
                r="7.2"
                fill="none"
                stroke={palette.mid}
                strokeOpacity="0.6"
                strokeWidth="1.25"
              />
            ) : null}
            {stop.isNextTarget ? (
              <circle
                cx={stop.pt.x}
                cy={stop.pt.y}
                r={isApproachingNext ? 7.5 : 5.6}
                fill="none"
                stroke={palette.approachRing}
                strokeWidth={isApproachingNext ? "1.5" : "1"}
                className="celestial-next-beacon"
              />
            ) : null}
            <circle
              cx={stop.pt.x}
              cy={stop.pt.y}
              r={stop.isCurrent ? 4 : stop.isNextTarget ? 3.3 : stop.passed ? 3 : 2.6}
              fill={
                stop.passed || stop.isCurrent
                  ? "#ffffff"
                  : stop.isNextTarget
                    ? palette.approachRing
                    : "rgba(255, 255, 255, 0.38)"
              }
            />
          </g>
        ))}

        {/* Current live solar/lunar orb with breathing aura + ripple motion */}
        {isToday ? (
          <g filter={`url(#${uid}-active-glow)`}>
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="11.5"
              fill={palette.mid}
              fillOpacity="0.28"
              className="celestial-orb-ripple"
              style={{ animationDuration: `${pulseDurationSec}s` }}
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="9"
              fill="rgba(255, 255, 255, 0.28)"
              className="celestial-orb-halo"
              style={{ animationDuration: `${pulseDurationSec}s` }}
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              r="5"
              fill={palette.orb}
              stroke="#ffffff"
              strokeWidth="1.2"
            />
          </g>
        ) : null}
      </svg>
    </div>
  );
}
