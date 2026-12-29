"use client";

import { useEffect, useRef, useState } from "react";

const TABS = [
  { key: "available", label: "Available Today" },
  { key: "products", label: "Our Products" },
];

// Used two ways: (1) to guess a bite-sized emoji for an item, purely
// cosmetic, and (2) as a fallback category for any sheet row whose own
// "category" cell is left blank. Checked in order, first match wins.
const CATEGORIES = [
  { label: "Puffs", icon: "🥟", match: /puff/i },
  { label: "Cookies", icon: "🍪", match: /cookie/i },
  { label: "Rusks", icon: "🍞", match: /rusk/i },
  { label: "Cakes", icon: "🍰", match: /cake/i },
  { label: "Breads", icon: "🍞", match: /bread|loaf/i },
  { label: "Pastries", icon: "🧁", match: /pastry/i },
  { label: "Chocolates", icon: "🍫", match: /chocolate|choco/i },
  { label: "Plum Cakes", icon: "🫐", match: /plum/i },
];
const OTHER_CATEGORY = { label: "Others", icon: "🥐" };

const iconFor = (name) => {
  const match = CATEGORIES.find(({ match }) => match.test(name));
  return match ? match.icon : OTHER_CATEGORY.icon;
};

// The sheet's own "category" cell wins when a row has one; otherwise the
// name is matched against CATEGORIES, falling back to "Others".
const categoryOf = (item) => {
  const fromSheet = (item.category || "").trim();
  if (fromSheet) return fromSheet;
  const match = CATEGORIES.find(({ match }) => match.test(item.name));
  return match ? match.label : OTHER_CATEGORY.label;
};

const iconForCategory = (label) => CATEGORIES.find((c) => c.label === label)?.icon || OTHER_CATEGORY.icon;

export default function AvailableTabs({ items }) {
  const [activeTab, setActiveTab] = useState("available");
  const [activeCategory, setActiveCategory] = useState("All");
  const isAvailableTab = activeTab === "available";

  // Keep the sheet's own row order throughout; only filter, never re-sort.
  const tagged = items.map((item) => ({
    ...item,
    inStock: item.available === "yes",
    categoryLabel: categoryOf(item),
  }));
  const availableCount = tagged.filter((item) => item.inStock).length;

  // Items for the active Available/Products tab, before the category filter.
  const inTab = isAvailableTab ? tagged.filter((item) => item.inStock) : tagged;

  // Category chips + counts are based on the active tab's items, so a count
  // next to "Cakes" always matches what you'd actually see if you tapped it.
  const categoryCounts = inTab.reduce((counts, item) => {
    counts[item.categoryLabel] = (counts[item.categoryLabel] || 0) + 1;
    return counts;
  }, {});
  const categoryLabels = Object.keys(categoryCounts).sort();

  // If switching tabs makes the currently-selected category disappear
  // (e.g. nothing in "Available Today" falls under "Pastries" right now),
  // fall back to "All" instead of silently showing an empty grid.
  useEffect(() => {
    if (activeCategory !== "All" && !categoryLabels.includes(activeCategory)) {
      setActiveCategory("All");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const visible = activeCategory === "All" ? inTab : inTab.filter((item) => item.categoryLabel === activeCategory);

  const chipRef = useRef(null);
  const [canScroll, setCanScroll] = useState({ left: false, right: false });

  const updateArrows = () => {
    const el = chipRef.current;
    if (!el) return;
    setCanScroll({
      left: el.scrollLeft > 1,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1,
    });
  };

  // Re-check when the tab or sheet data changes, or the window is resized.
  useEffect(() => {
    updateArrows();
    window.addEventListener("resize", updateArrows);
    return () => window.removeEventListener("resize", updateArrows);
  }, [activeTab, items]);

  const scrollChips = (direction) => {
    chipRef.current?.scrollBy({ left: direction * 300, behavior: "smooth" });
  };

  const arrowClass =
    "hidden h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#a8520f] text-xl font-bold text-white shadow-md sm:flex disabled:cursor-default disabled:opacity-30";

  return (
    <div className="w-full">
      {/* HEADING */}
      <div className="mb-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#fdeacb] px-4 py-1.5 text-xs font-bold uppercase tracking-[0.15em] text-[#a8520f]">
          {isAvailableTab ? "🔴 Live from the counter" : "📖 Full menu"}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold text-[#3b1f12] sm:text-4xl">
          {isAvailableTab ? "Available Today" : "Our Products"}
        </h1>
        <p className="mt-2 text-sm text-[#8a6a45]">
          {isAvailableTab
            ? "Straight out of the oven — updated as it happens."
            : "The complete Bread Factory menu."}
        </p>
      </div>

      {/* TAB NAVIGATION */}
      <div className="mb-6 flex justify-center">
        <div className="relative inline-flex rounded-full bg-[#f4e3c8] p-1 shadow-inner">
          <span
            className={`absolute inset-y-1 w-[calc(50%-4px)] rounded-full bg-[#a8520f] shadow-md transition-transform duration-300 ease-out ${
              activeTab === "available" ? "translate-x-0" : "translate-x-[calc(100%+8px)]"
            }`}
            aria-hidden="true"
          />
          {TABS.map(({ key, label }) => {
            const active = activeTab === key;
            const count = key === "available" ? availableCount : tagged.length;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`relative z-10 flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-colors duration-300 sm:px-6 sm:text-base ${
                  active ? "text-white" : "text-[#8a6a45] hover:text-[#a8520f]"
                }`}
              >
                {label}
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    active ? "bg-white/25 text-white" : "bg-white/70 text-[#a8520f]"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* CATEGORY FILTER CHIPS: swipe on phones, arrow buttons on bigger screens. */}
      <div className="mb-10 flex items-center gap-2">
        <button
          type="button"
          onClick={() => scrollChips(-1)}
          disabled={!canScroll.left}
          aria-label="Scroll categories left"
          className={arrowClass}
        >
          ‹
        </button>

        <div
          ref={chipRef}
          onScroll={updateArrows}
          className="chip-scroll flex min-w-0 flex-1 gap-2.5 overflow-x-auto p-1"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {["All", ...categoryLabels].map((label) => (
            <button
              key={label}
              onClick={() => setActiveCategory(label)}
              className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                activeCategory === label
                  ? "bg-[#a8520f] text-white shadow-[0_4px_12px_rgba(168,82,15,0.35)]"
                  : "bg-[#f4e9d8] text-[#6b5236] hover:bg-[#ecddc0]"
              }`}
            >
              {label !== "All" && <span className="mr-1">{iconForCategory(label)}</span>}
              {label}{" "}
              <span className="opacity-70">· {label === "All" ? inTab.length : categoryCounts[label]}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => scrollChips(1)}
          disabled={!canScroll.right}
          aria-label="Scroll categories right"
          className={arrowClass}
        >
          ›
        </button>
      </div>
      {/* Hides the scrollbar on the chip row in WebKit browsers (Chrome,
          Safari, Edge); the scrollbarWidth/msOverflowStyle inline style above
          covers Firefox and old Edge. */}
      <style>{`.chip-scroll::-webkit-scrollbar { display: none; }`}</style>

      {/* PRODUCT GRID */}
      {visible.length === 0 ? (
        <div className="mx-auto max-w-md rounded-3xl border-2 border-dashed border-[#e3c192] bg-[#fff5e4] px-6 py-14 text-center">
          <p className="text-5xl">🥐</p>
          <p className="mt-4 text-lg font-semibold text-[#3b1f12]">
            {activeCategory !== "All"
              ? `No ${activeCategory.toLowerCase()} right now`
              : isAvailableTab
                ? "Nothing is on the shelf today"
                : "No products found"}
          </p>
          <p className="mt-1 text-sm text-[#8a6a45]">
            {activeCategory !== "All"
              ? "Try another category, or tap All to see everything."
              : isAvailableTab
                ? "Check the Our Products tab, or call the shop."
                : "Please check back later."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item, i) => (
            <li
              key={`${activeTab}-${activeCategory}-${i}`}
              className="group relative flex items-center justify-between gap-3 overflow-hidden rounded-2xl bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(168,82,15,0.1)] ring-1 ring-[#f0d4a8] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgba(168,82,15,0.18)] hover:ring-[#c56517]"
            >
              <span className="pointer-events-none absolute -right-6 -top-6 h-16 w-16 rounded-full bg-gradient-to-br from-[#fdeacb] to-transparent opacity-80 transition-transform duration-300 group-hover:scale-125" />

              <div className="relative flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff5e4] text-xl ring-1 ring-[#f0d4a8]">
                  {iconFor(item.name)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold leading-snug text-[#3b1f12] sm:text-base">
                    {item.name}
                  </p>
                  {item.inStock ? (
                    <span className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-green-700">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-600" />
                      Available
                    </span>
                  ) : (
                    <span className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#b3261e]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#b3261e]" />
                      Not available today
                    </span>
                  )}
                </div>
              </div>

              <div className="relative shrink-0">
                {item.price ? (
                  <span className="whitespace-nowrap rounded-full bg-[#fdeacb] px-3 py-1.5 text-base font-extrabold text-[#a8520f] sm:text-lg">
                    ₹{item.price}
                  </span>
                ) : (
                  <span className="whitespace-nowrap rounded-full bg-[#f4e9d8] px-3 py-1.5 text-xs font-semibold text-[#9c836a] sm:text-sm">
                    Ask for price
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}