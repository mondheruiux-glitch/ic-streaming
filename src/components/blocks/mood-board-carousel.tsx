import * as React from "react";
import { cn } from "@/lib/utils";

interface GalleryShowItem {
  id: string;
  title: string;
  category: string;
  image: string;
  crop?: string;
}

const CENTER_SHOWCASE_SHOWS: GalleryShowItem[] = [
  {
    id: "fd-commanders-of-the-faithful",
    title: "Commanders of the Faithful",
    category: "Film & Drama",
    image: "/assets/islamchannel/shows/commanders-of-the-faithful.jpg",
    crop: "center 30%",
  },
  {
    id: "hu-footsteps-of-ibrahim-2026",
    title: "Footsteps of Ibrahim",
    category: "Hajj & Umrah",
    image: "/assets/islamchannel/shows/footsteps-of-ibrahim-2026.jpg",
    crop: "center center",
  },
  {
    id: "doc-mosques-around-the-world",
    title: "Mosques Around The World",
    category: "Documentaries",
    image: "/assets/islamchannel/shows/mosques-around-the-world.jpg",
    crop: "center center",
  },
  {
    id: "qr-the-holy-quran",
    title: "The Holy Quran",
    category: "Quran & Reflections",
    image: "/assets/islamchannel/shows/the-holy-quran.jpg",
    crop: "center center",
  },
  {
    id: "rs-the-name-i-need",
    title: "The Name I Need",
    category: "Religion & Spirituality",
    image: "/assets/islamchannel/shows/the-name-i-need.jpg",
    crop: "center center",
  },
];

const LEFT_STRIP_SHOWS: GalleryShowItem[] = [
  {
    id: "qr-conversations-in-the-quran",
    title: "Conversations in the Quran",
    category: "Quran & Reflections",
    image: "/assets/islamchannel/shows/conversations-in-the-quran.jpg",
  },
  {
    id: "rs-ramadan-journeys",
    title: "Ramadan Journeys",
    category: "Religion & Spirituality",
    image: "/assets/islamchannel/shows/ramadan-journeys.jpg",
  },
  {
    id: "hs-the-conquest-of-makkah",
    title: "The Conquest of Makkah",
    category: "History & Seerah",
    image: "/assets/islamchannel/shows/the-conquest-of-makkah.jpg",
  },
  {
    id: "hu-hajj-journey-of-a-lifetime",
    title: "Hajj: Journey of a Lifetime",
    category: "Hajj & Umrah",
    image: "/assets/islamchannel/shows/hajj-journey-of-a-lifetime.jpg",
  },
];

const RIGHT_INNER_SHOWS: GalleryShowItem[] = [
  {
    id: "fd-the-chronicles-of-ibrahim",
    title: "The Chronicles of Ibrahim",
    category: "Film & Drama",
    image: "/assets/islamchannel/shows/the-chronicles-of-ibrahim.jpg",
  },
  {
    id: "hs-islamic-civilisation",
    title: "Islamic Civilisation",
    category: "History & Seerah",
    image: "/assets/islamchannel/shows/islamic-civilisation.jpg",
  },
  {
    id: "fc-food-in-the-quran",
    title: "Food in the Quran",
    category: "Food & Cooking",
    image: "/assets/islamchannel/shows/food-in-the-quran.jpg",
  },
  {
    id: "doc-the-cities-of-faith",
    title: "The Cities of Faith",
    category: "Documentaries",
    image: "/assets/islamchannel/shows/the-cities-of-faith.jpg",
  },
];

const RIGHT_OUTER_SHOWS: GalleryShowItem[] = [
  {
    id: "fd-the-final-legacy",
    title: "The Final Legacy",
    category: "Film & Drama",
    image: "/assets/islamchannel/shows/the-final-legacy.jpg",
  },
  {
    id: "kf-oriental-scholars",
    title: "Oriental Scholars",
    category: "Kids & Family",
    image: "/assets/islamchannel/shows/oriental-scholars.jpg",
  },
  {
    id: "bf-the-halal-money-show",
    title: "The Halal Money Show",
    category: "Business & Finance",
    image: "/assets/islamchannel/shows/the-halal-money-show.jpg",
  },
  {
    id: "kf-bilal-a-new-breed-of-hero",
    title: "Bilal: A New Breed of Hero",
    category: "Kids & Family",
    image: "/assets/islamchannel/shows/bilal-a-new-breed-of-hero.jpg",
  },
];

declare global {
  interface Window {
    __icOpenDetail?: (showId: string, openerEl?: HTMLElement | null) => void;
    __icExploreAll?: () => void;
  }
}

function openShow(showId: string, openerEl?: HTMLElement | null) {
  if (typeof window.__icOpenDetail === "function") {
    window.__icOpenDetail(showId, openerEl);
  }
}

function openExploreAll() {
  if (typeof window.__icExploreAll === "function") {
    window.__icExploreAll();
  }
}

function MosaicTile({
  item,
  aspectClass,
  tabIndex = 0,
  dimmed = false,
}: {
  item: GalleryShowItem;
  aspectClass: string;
  tabIndex?: number;
  dimmed?: boolean;
}) {
  return (
    <button
      type="button"
      tabIndex={tabIndex}
      onClick={(e) => openShow(item.id, e.currentTarget)}
      aria-label={`${item.title} — ${item.category}`}
      className={cn(
        "group relative block w-full shrink-0 overflow-hidden bg-zinc-950 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b]",
        aspectClass
      )}
    >
      <img
        src={item.image}
        alt={item.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        style={{ objectPosition: item.crop || "center center" }}
        className={cn(
          "h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.04] group-hover:brightness-100",
          dimmed ? "brightness-[0.62]" : "brightness-[0.78]"
        )}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      />
      <span className="pointer-events-none absolute inset-x-3 bottom-2.5 truncate font-sans text-[11px] font-medium tracking-wide text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
        {item.title}
      </span>
    </button>
  );
}

function MarqueeColumn({
  items,
  direction,
  tileHeights,
  className,
  dimmed = false,
}: {
  items: GalleryShowItem[];
  direction: "up" | "down" | "down-slow";
  tileHeights: string[];
  className?: string;
  dimmed?: boolean;
}) {
  const trackClass =
    direction === "up"
      ? "mbc-track-up"
      : direction === "down-slow"
        ? "mbc-track-down-slow"
        : "mbc-track-down";

  return (
    <div className={cn("relative h-full overflow-hidden", className)}>
      <div className={cn("flex flex-col will-change-transform", trackClass)}>
        {[0, 1].map((dupIdx) => (
          <div
            key={dupIdx}
            aria-hidden={dupIdx === 1 ? "true" : undefined}
            className="flex flex-col gap-3.5 pb-3.5"
          >
            {items.map((item, i) => (
              <MosaicTile
                key={`${dupIdx}-${item.id}`}
                item={item}
                aspectClass={tileHeights[i % tileHeights.length]}
                tabIndex={dupIdx === 1 ? -1 : 0}
                dimmed={dimmed}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MoodBoardCarousel() {
  return (
    <div
      className="relative w-full overflow-hidden bg-[#131015] font-sans select-none"
      aria-label="Featured Islam Channel shows infinite gallery"
    >
      <div className="grid h-[440px] grid-cols-1 gap-3.5 sm:h-[520px] md:grid-cols-[minmax(0,1.45fr)_minmax(0,0.56fr)_minmax(0,0.39fr)] lg:h-[600px]">
        {/* Left + Center Moving Featured Stage */}
        <div className="relative grid h-full grid-cols-[minmax(0,1fr)] gap-3.5 overflow-hidden md:grid-cols-[minmax(88px,0.24fr)_minmax(0,1fr)]">
          {/* Far-left narrow vertical filmstrip */}
          <MarqueeColumn
            items={LEFT_STRIP_SHOWS}
            direction="up"
            tileHeights={["aspect-[3/4]", "aspect-[3/4]", "aspect-[4/5]", "aspect-[3/4]"]}
            className="hidden md:block"
          />

          {/* Center wide moving filmstrip */}
          <MarqueeColumn
            items={CENTER_SHOWCASE_SHOWS}
            direction="down-slow"
            tileHeights={["aspect-[16/10]", "aspect-[4/3]", "aspect-[16/10]", "aspect-[16/11]", "aspect-[4/3]"]}
            dimmed
          />

          {/* Rich bottom-left contrast scrim so overlay typography stays crisp over moving posters */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-tr from-[#131015]/95 via-[#131015]/65 to-transparent"
          />

          {/* Overlay Typography & CTA */}
          <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-end px-5 pb-6 sm:px-7 sm:pb-8 md:px-7 md:pb-9 lg:px-9">
            <div className="mb-4 max-w-md sm:mb-5">
              <p className="mb-1.5 font-sans text-[12px] font-medium tracking-[0.06em] text-[#dfb11b]/90 tabular-nums sm:text-[12.5px]">
                Infinite Gallery · 11 Categories
              </p>
              <h3 className="m-0 font-sans text-[clamp(1.65rem,2.9vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.025em] text-white [text-wrap:balance] drop-shadow-[0_4px_18px_rgba(0,0,0,0.8)]">
                Explore Shows
              </h3>
            </div>

            <div className="pointer-events-auto flex items-center">
              <button
                type="button"
                id="home-open-explore-btn"
                onClick={openExploreAll}
                className="inline-flex h-9 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 font-sans text-[12.5px] font-medium tracking-[0.01em] text-white backdrop-blur-md transition-colors duration-200 hover:border-white hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dfb11b] sm:h-10 sm:px-6 sm:text-[13px]"
              >
                <span>Explore All</span>
                <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    d="M6 3.5L10.5 8 6 12.5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Right Inner Mosaic Filmstrip (gliding downward) */}
        <MarqueeColumn
          items={RIGHT_INNER_SHOWS}
          direction="down"
          tileHeights={["aspect-[16/10]", "aspect-[16/10]", "aspect-[4/3]", "aspect-[16/10]"]}
          className="hidden md:block"
        />

        {/* Right Outer Tall Mosaic Filmstrip (gliding upward) */}
        <MarqueeColumn
          items={RIGHT_OUTER_SHOWS}
          direction="up"
          tileHeights={["aspect-[4/5]", "aspect-[3/4]", "aspect-[4/5]", "aspect-[3/4]"]}
          className="hidden md:block"
        />
      </div>

      {/* Subtle Top & Bottom Edge Fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-[#131015]/90 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-16 bg-gradient-to-t from-[#131015]/95 to-transparent"
      />
    </div>
  );
}
