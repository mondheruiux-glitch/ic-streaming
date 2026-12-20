import * as React from "react";
import type { PrayerName } from "../../lib/prayer-engine";

interface WeatherSkyCanvasProps {
  phase: PrayerName;
}

interface SkyThemeConfig {
  gradient: string;
  rayColor: string;
  horizonGlow: string;
  secondaryGlow: string;
  wispPrimary: string;
  wispSecondary: string;
  starFieldOpacity: number;
  moonOpacity: number;
  showSunOrb: boolean;
}

const SKY_THEMES: Record<PrayerName, SkyThemeConfig> = {
  Fajr: {
    gradient:
      "linear-gradient(180deg, #091026 0%, #162447 36%, #2c3e6b 68%, #4b4668 88%, #1a1b33 100%)",
    rayColor: "rgba(251, 191, 146, 0.18)",
    horizonGlow:
      "radial-gradient(ellipse 100% 48% at 50% 92%, rgba(251, 186, 120, 0.36) 0%, rgba(244, 152, 142, 0.16) 44%, transparent 74%)",
    secondaryGlow:
      "radial-gradient(ellipse 85% 42% at 56% 78%, rgba(244, 162, 158, 0.22) 0%, transparent 70%)",
    wispPrimary: "rgba(176, 194, 242, 0.14)",
    wispSecondary: "rgba(244, 180, 166, 0.12)",
    starFieldOpacity: 0.58,
    moonOpacity: 0.42,
    showSunOrb: false,
  },
  Sunrise: {
    gradient:
      "linear-gradient(180deg, #2766ad 0%, #4b8fd1 38%, #6da8dc 70%, #376aa6 100%)",
    rayColor: "rgba(255, 244, 214, 0.34)",
    horizonGlow:
      "radial-gradient(circle at 22% 8%, rgba(255, 248, 214, 0.58) 0%, rgba(253, 224, 140, 0.22) 42%, transparent 72%)",
    secondaryGlow:
      "radial-gradient(ellipse 80% 42% at 36% 18%, rgba(253, 200, 140, 0.3) 0%, transparent 70%)",
    wispPrimary: "rgba(255, 255, 255, 0.34)",
    wispSecondary: "rgba(224, 238, 255, 0.26)",
    starFieldOpacity: 0,
    moonOpacity: 0,
    showSunOrb: true,
  },
  Dhuhr: {
    gradient:
      "linear-gradient(180deg, #1b5fb2 0%, #2f7bd0 36%, #3c8ad8 72%, #1d579e 100%)",
    rayColor: "rgba(255, 252, 235, 0.28)",
    horizonGlow:
      "radial-gradient(circle at 20% 6%, rgba(255, 255, 255, 0.46) 0%, rgba(253, 230, 138, 0.16) 45%, transparent 74%)",
    secondaryGlow:
      "radial-gradient(ellipse 75% 44% at 62% 16%, rgba(186, 230, 253, 0.28) 0%, transparent 70%)",
    wispPrimary: "rgba(255, 255, 255, 0.32)",
    wispSecondary: "rgba(219, 234, 254, 0.24)",
    starFieldOpacity: 0,
    moonOpacity: 0,
    showSunOrb: true,
  },
  Asr: {
    gradient:
      "linear-gradient(180deg, #2b4570 0%, #4b6187 36%, #6a6b88 72%, #343d5e 100%)",
    rayColor: "rgba(253, 200, 154, 0.24)",
    horizonGlow:
      "radial-gradient(ellipse 85% 46% at 68% 22%, rgba(251, 191, 120, 0.36) 0%, transparent 70%)",
    secondaryGlow:
      "radial-gradient(ellipse 80% 42% at 32% 76%, rgba(245, 158, 100, 0.24) 0%, transparent 72%)",
    wispPrimary: "rgba(235, 198, 186, 0.24)",
    wispSecondary: "rgba(176, 156, 178, 0.2)",
    starFieldOpacity: 0,
    moonOpacity: 0,
    showSunOrb: true,
  },
  Maghrib: {
    gradient:
      "linear-gradient(180deg, #171a3b 0%, #372852 36%, #673957 68%, #8f4c4c 88%, #261b33 100%)",
    rayColor: "rgba(251, 169, 128, 0.22)",
    horizonGlow:
      "radial-gradient(ellipse 105% 50% at 50% 94%, rgba(245, 165, 65, 0.42) 0%, rgba(234, 88, 12, 0.16) 44%, transparent 74%)",
    secondaryGlow:
      "radial-gradient(ellipse 85% 44% at 44% 76%, rgba(225, 112, 148, 0.28) 0%, transparent 72%)",
    wispPrimary: "rgba(229, 158, 150, 0.2)",
    wispSecondary: "rgba(142, 102, 152, 0.2)",
    starFieldOpacity: 0.34,
    moonOpacity: 0.28,
    showSunOrb: false,
  },
  Isha: {
    gradient:
      "linear-gradient(180deg, #050914 0%, #0d1630 38%, #162347 72%, #070b18 100%)",
    rayColor: "rgba(165, 180, 252, 0.1)",
    horizonGlow:
      "radial-gradient(circle at 80% 14%, rgba(59, 130, 246, 0.26) 0%, rgba(30, 64, 175, 0.12) 44%, transparent 68%)",
    secondaryGlow:
      "radial-gradient(ellipse 88% 50% at 24% 26%, rgba(99, 102, 241, 0.2) 0%, transparent 72%)",
    wispPrimary: "rgba(96, 122, 182, 0.14)",
    wispSecondary: "rgba(56, 76, 128, 0.16)",
    starFieldOpacity: 0.85,
    moonOpacity: 0.65,
    showSunOrb: false,
  },
};

interface PinpointStar {
  left: number;
  top: number;
  sizePx: number;
  alpha: number;
  delay: string;
  duration: string;
  glint?: boolean;
}

const PINPOINT_STARS: PinpointStar[] = [
  { left: 6.5, top: 8.2, sizePx: 1.5, alpha: 0.65, delay: "0.2s", duration: "5.2s" },
  { left: 11.4, top: 19.5, sizePx: 1, alpha: 0.45, delay: "1.4s", duration: "4.6s" },
  { left: 15.8, top: 11.0, sizePx: 2, alpha: 0.82, delay: "0.7s", duration: "6.0s", glint: true },
  { left: 21.2, top: 27.4, sizePx: 1, alpha: 0.4, delay: "2.3s", duration: "5.4s" },
  { left: 26.7, top: 6.8, sizePx: 1.5, alpha: 0.7, delay: "1.9s", duration: "4.8s" },
  { left: 31.5, top: 16.2, sizePx: 1, alpha: 0.38, delay: "3.1s", duration: "5.8s" },
  { left: 36.9, top: 23.8, sizePx: 1.5, alpha: 0.52, delay: "0.9s", duration: "6.2s" },
  { left: 42.1, top: 9.6, sizePx: 1, alpha: 0.55, delay: "2.6s", duration: "4.5s" },
  { left: 47.4, top: 14.5, sizePx: 2, alpha: 0.78, delay: "1.1s", duration: "5.6s", glint: true },
  { left: 53.2, top: 7.4, sizePx: 1, alpha: 0.42, delay: "3.5s", duration: "5.1s" },
  { left: 58.6, top: 20.8, sizePx: 1.5, alpha: 0.62, delay: "0.5s", duration: "4.9s" },
  { left: 63.4, top: 11.8, sizePx: 1, alpha: 0.48, delay: "2.1s", duration: "6.1s" },
  { left: 68.9, top: 26.1, sizePx: 1, alpha: 0.36, delay: "1.7s", duration: "5.3s" },
  { left: 73.5, top: 8.5, sizePx: 1.5, alpha: 0.74, delay: "2.9s", duration: "4.7s" },
  { left: 79.2, top: 18.4, sizePx: 1, alpha: 0.44, delay: "0.4s", duration: "5.9s" },
  { left: 84.8, top: 6.1, sizePx: 2, alpha: 0.84, delay: "1.5s", duration: "6.4s", glint: true },
  { left: 89.6, top: 22.9, sizePx: 1, alpha: 0.5, delay: "2.8s", duration: "5.0s" },
  { left: 94.1, top: 12.6, sizePx: 1.5, alpha: 0.6, delay: "0.8s", duration: "5.5s" },
  { left: 9.2, top: 31.5, sizePx: 1, alpha: 0.32, delay: "2.2s", duration: "6.3s" },
  { left: 29.1, top: 34.0, sizePx: 1, alpha: 0.3, delay: "1.3s", duration: "5.7s" },
  { left: 51.0, top: 29.6, sizePx: 1, alpha: 0.34, delay: "3.3s", duration: "4.9s" },
  { left: 75.8, top: 32.4, sizePx: 1, alpha: 0.32, delay: "0.6s", duration: "6.0s" },
];

export default function WeatherSkyCanvas({ phase }: WeatherSkyCanvasProps) {
  const theme = SKY_THEMES[phase];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden transition-all duration-1000"
      style={{ background: theme.gradient }}
    >
      {/* Animated Celestial Prayer Glow — Primary & Secondary Hue-Shift Layers */}
      <div
        className="celestial-glow-primary absolute inset-0 transition-opacity duration-1000"
        style={{ background: theme.horizonGlow }}
      />
      <div
        className="celestial-glow-secondary absolute inset-0 transition-opacity duration-1000"
        style={{ background: theme.secondaryGlow }}
      />

      {/* Volumetric Diagonal Sun Rays (Sunrise / Dhuhr / Asr) */}
      {theme.showSunOrb ? (
        <div
          className="celestial-ray-shimmer absolute -top-24 -left-16 h-[520px] w-[720px]"
          style={{
            background: `conic-gradient(from 118deg at 18% 12%, transparent 0deg, ${theme.rayColor} 14deg, transparent 28deg, ${theme.rayColor} 38deg, transparent 54deg, ${theme.rayColor} 64deg, transparent 84deg)`,
            filter: "blur(18px)",
          }}
        />
      ) : null}

      {/* Crisp Pinpoint Starfield (no stretched SVG circles, fades gently above horizon) */}
      {theme.starFieldOpacity > 0 ? (
        <div
          className="absolute inset-x-0 top-0 h-[56%] transition-opacity duration-1000"
          style={{
            opacity: theme.starFieldOpacity,
            maskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 48%, rgba(0,0,0,0) 96%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 48%, rgba(0,0,0,0) 96%)",
          }}
        >
          {PINPOINT_STARS.map((star, idx) => (
            <span
              key={idx}
              className="weather-star-twinkle absolute rounded-full bg-white"
              style={{
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.sizePx}px`,
                height: `${star.sizePx}px`,
                opacity: star.alpha,
                animationDelay: star.delay,
                animationDuration: star.duration,
                boxShadow: star.glint
                  ? "0 0 6px 1px rgba(255, 255, 255, 0.55)"
                  : undefined,
              }}
            />
          ))}
        </div>
      ) : null}

      {/* Delicate Luminous Crescent Moon for Fajr / Maghrib / Isha */}
      {theme.moonOpacity > 0 ? (
        <div
          className="absolute right-[10%] top-[86px] sm:right-[14%] sm:top-[94px] transition-opacity duration-1000"
          style={{ opacity: theme.moonOpacity }}
        >
          <div
            className="absolute -inset-6 rounded-full blur-2xl"
            style={{
              background:
                phase === "Isha"
                  ? "radial-gradient(circle, rgba(191, 219, 254, 0.32) 0%, transparent 70%)"
                  : "radial-gradient(circle, rgba(254, 243, 199, 0.24) 0%, transparent 70%)",
            }}
          />
          <svg
            viewBox="0 0 48 48"
            className="relative h-9 w-9 sm:h-11 sm:w-11"
            fill="none"
          >
            <defs>
              <linearGradient id="sky-crescent-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
            </defs>
            <path
              d="M28.5 7.2A16.8 16.8 0 1 0 40.8 33.4A13.8 13.8 0 1 1 28.5 7.2Z"
              fill="url(#sky-crescent-grad)"
            />
          </svg>
        </div>
      ) : null}

      {/* Soft Painterly Atmospheric Cloud Wisps (smooth multi-radial CSS layers) */}
      <div className="weather-cloud-drift-slow absolute -top-20 -left-[12%] h-[360px] w-[124%]">
        <div
          className="absolute left-[4%] top-6 h-48 w-[46%] rounded-full blur-3xl"
          style={{
            background: `radial-gradient(ellipse at center, ${theme.wispPrimary} 0%, transparent 72%)`,
          }}
        />
        <div
          className="absolute right-[8%] top-10 h-52 w-[50%] rounded-full blur-3xl"
          style={{
            background: `radial-gradient(ellipse at center, ${theme.wispSecondary} 0%, transparent 72%)`,
          }}
        />
      </div>

      <div className="weather-cloud-drift-alt absolute top-12 -right-[10%] h-[280px] w-[115%]">
        <div
          className="absolute left-[22%] top-8 h-44 w-[54%] rounded-full blur-3xl"
          style={{
            background: `radial-gradient(ellipse at center, ${theme.wispSecondary} 0%, transparent 74%)`,
          }}
        />
      </div>

      {/* Subtle Bottom Scrim for Comfortable Reading */}
      <div
        className="absolute inset-x-0 bottom-0 h-48"
        style={{
          background:
            "linear-gradient(to top, rgba(4, 6, 14, 0.34) 0%, transparent 100%)",
        }}
      />
    </div>
  );
}
