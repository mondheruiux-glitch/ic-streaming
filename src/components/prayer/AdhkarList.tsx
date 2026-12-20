import * as React from "react";
import { Check, RotateCcw, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ADHKAR_CATEGORIES,
  ADHKAR_ITEMS,
  type AdhkarCategory,
} from "../../data/adhkar";
import { formatDateKey } from "../../lib/prayer-engine";

const STORAGE_KEY_PREFIX = "ic_adhkar_progress_v1_";

function loadTodayCounts(): Record<string, number> {
  try {
    const key = `${STORAGE_KEY_PREFIX}${formatDateKey(new Date())}`;
    const raw = localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveTodayCounts(counts: Record<string, number>): void {
  try {
    const key = `${STORAGE_KEY_PREFIX}${formatDateKey(new Date())}`;
    localStorage.setItem(key, JSON.stringify(counts));
  } catch {
    // Ignore storage quota errors
  }
}

export default function AdhkarList() {
  const [category, setCategory] = React.useState<AdhkarCategory>("morning");
  const [query, setQuery] = React.useState("");
  const [counts, setCounts] = React.useState<Record<string, number>>(() =>
    loadTodayCounts()
  );

  React.useEffect(() => {
    saveTodayCounts(counts);
  }, [counts]);

  const categoryItems = React.useMemo(
    () => ADHKAR_ITEMS.filter((item) => item.category === category),
    [category]
  );

  const filteredItems = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categoryItems;
    return categoryItems.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.translation.toLowerCase().includes(q) ||
        item.transliteration.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q)
    );
  }, [categoryItems, query]);

  const completedInCategory = React.useMemo(
    () =>
      categoryItems.filter((item) => (counts[item.id] ?? 0) >= item.targetCount)
        .length,
    [categoryItems, counts]
  );

  const incrementItem = (id: string, targetCount: number) => {
    setCounts((prev) => {
      const current = prev[id] ?? 0;
      if (current >= targetCount) return prev;
      return { ...prev, [id]: current + 1 };
    });
  };

  const resetItem = (id: string) => {
    setCounts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const resetCategory = () => {
    setCounts((prev) => {
      const next = { ...prev };
      categoryItems.forEach((item) => {
        delete next[item.id];
      });
      return next;
    });
  };

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Category Tabs */}
      <div
        className="grid grid-cols-2 sm:grid-cols-4 gap-1 rounded-2xl bg-black/20 p-1"
        role="tablist"
        aria-label="Adhkar categories"
      >
        {ADHKAR_CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCategory(cat.id)}
              className={cn(
                "min-h-[38px] rounded-xl px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                active
                  ? "bg-white text-slate-950 font-semibold"
                  : "text-white/70 hover:text-white"
              )}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Search + Progress */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/70"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search adhkar..."
            aria-label="Search adhkar"
            className="h-10 w-full rounded-xl border border-white/28 bg-black/25 pl-10 pr-3 text-sm text-white placeholder:text-white/65 focus:border-white/55 focus:outline-none transition-colors"
          />
        </div>

        <div className="flex items-center justify-between gap-3 text-xs text-white/80 sm:justify-end shrink-0">
          <span className="tabular-nums font-medium">
            {completedInCategory} of {categoryItems.length} done
          </span>
          {categoryItems.some((item) => (counts[item.id] ?? 0) > 0) ? (
            <button
              type="button"
              onClick={resetCategory}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-white/[0.1] px-2.5 text-xs font-medium text-white/85 hover:bg-white/[0.18] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="size-3.5" />
              <span>Reset</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Adhkar Items */}
      <div className="flex flex-col gap-3">
        {filteredItems.length === 0 ? (
          <div className="adhkar-cascade-item rounded-2xl border border-white/10 bg-black/20 px-6 py-8 text-center">
            <p className="text-sm font-semibold text-white">
              No matching adhkar
            </p>
            <p className="mt-1 text-xs text-white/65">
              Try a different keyword or clear the search filter.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-4 min-h-[40px] rounded-xl bg-white px-4 text-xs font-semibold text-slate-950"
            >
              Clear search
            </button>
          </div>
        ) : (
          filteredItems.map((item, index) => {
            const count = counts[item.id] ?? 0;
            const isComplete = count >= item.targetCount;
            const pct = Math.min(100, (count / item.targetCount) * 100);
            const circumference = 2 * Math.PI * 14;
            const dashOffset = circumference - (pct / 100) * circumference;

            return (
              <article
                key={item.id}
                style={{ animationDelay: `${Math.min(index, 8) * 65}ms` }}
                className={cn(
                  "adhkar-cascade-item rounded-2xl border p-4 sm:p-5 transition-colors",
                  isComplete
                    ? "border-[#f5c451]/35 bg-white/[0.12]"
                    : "border-white/12 bg-black/20"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-white">
                      {item.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-white/75">
                      {item.source} ·{" "}
                      <span className="tabular-nums">{item.targetCount}×</span>
                    </p>
                  </div>
                </div>

                {/* Arabic Script */}
                <p
                  dir="rtl"
                  lang="ar"
                  className="mt-3.5 text-right text-[22px] leading-[2.05] text-white"
                  style={{
                    fontFamily:
                      "'Amiri', 'Noto Naskh Arabic', 'Geeza Pro', serif",
                  }}
                >
                  {item.arabic}
                </p>

                {/* Transliteration & Translation */}
                <p className="mt-2.5 text-xs italic leading-relaxed text-white/75">
                  {item.transliteration}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-white/90">
                  {item.translation}
                </p>

                {/* Interactive Counter */}
                <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-white/12 pt-3">
                  <button
                    type="button"
                    onClick={() => incrementItem(item.id, item.targetCount)}
                    aria-label={
                      isComplete
                        ? `${item.title} completed`
                        : `Count ${item.title}, ${count} of ${item.targetCount}`
                    }
                    className={cn(
                      "min-h-[44px] flex-1 inline-flex items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-sm font-medium transition-all active:scale-[0.99]",
                      isComplete
                        ? "bg-white text-slate-950"
                        : "bg-white/[0.1] text-white hover:bg-white/[0.18]"
                    )}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span className="relative inline-flex h-8 w-8 items-center justify-center">
                        <svg
                          viewBox="0 0 36 36"
                          className="h-8 w-8 -rotate-90"
                          aria-hidden="true"
                        >
                          <circle
                            cx="18"
                            cy="18"
                            r="14"
                            fill="none"
                            stroke={
                              isComplete
                                ? "rgba(15, 23, 42, 0.2)"
                                : "rgba(255, 255, 255, 0.2)"
                            }
                            strokeWidth="2.5"
                          />
                          <circle
                            cx="18"
                            cy="18"
                            r="14"
                            fill="none"
                            stroke={isComplete ? "#0f172a" : "#f5c451"}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            strokeDashoffset={dashOffset}
                            className="transition-[stroke-dashoffset] duration-150"
                          />
                        </svg>
                        {isComplete ? (
                          <Check className="absolute size-3.5 text-slate-950" />
                        ) : null}
                      </span>
                      <span>{isComplete ? "Completed" : "Tap to count"}</span>
                    </span>

                    <span className="tabular-nums text-xs font-semibold">
                      {count} / {item.targetCount}
                    </span>
                  </button>

                  {count > 0 ? (
                    <button
                      type="button"
                      onClick={() => resetItem(item.id)}
                      aria-label={`Reset ${item.title} counter`}
                      className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl bg-white/[0.08] text-white/75 hover:bg-white/[0.16] hover:text-white transition-colors"
                    >
                      <RotateCcw className="size-4" />
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
