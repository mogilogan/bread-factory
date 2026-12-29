"use client";

import { useState } from "react";

const TABS = [
  { key: "available", label: "Available Today" },
  { key: "products", label: "Our Products" },
];

// Guess a bite-sized emoji for each item from its name, purely cosmetic.
const CATEGORY_ICONS = [
  [/puff/i, "🥟"],
  [/cookie/i, "🍪"],
  [/rusk/i, "🍞"],
  [/cake/i, "🍰"],
  [/bread|loaf/i, "🍞"],
  [/pastry/i, "🧁"],
  [/chocolate|choco/i, "🍫"],
  [/plum/i, "🫐"],
];

const iconFor = (name) => {
  const match = CATEGORY_ICONS.find(([re]) => re.test(name));
  return match ? match[1] : "🥐";
};

export default function AvailableTabs({ items }) {
  const [activeTab, setActiveTab] = useState("available");
  const isAvailableTab = activeTab === "available";

  // Keep the sheet's own row order throughout; only filter, never re-sort.
  const tagged = items.map((item) => ({ ...item, inStock: item.available === "yes" }));
  const availableCount = tagged.filter((item) => item.inStock).length;

  const visible = isAvailableTab ? tagged.filter((item) => item.inStock) : tagged;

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
      <div className="mb-10 flex justify-center">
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

      {/* PRODUCT GRID */}
      {visible.length === 0 ? (
        <div className="mx-auto max-w-md rounded-3xl border-2 border-dashed border-[#e3c192] bg-[#fff5e4] px-6 py-14 text-center">
          <p className="text-5xl">🥐</p>
          <p className="mt-4 text-lg font-semibold text-[#3b1f12]">
            {isAvailableTab ? "Nothing is on the shelf today" : "No products found"}
          </p>
          <p className="mt-1 text-sm text-[#8a6a45]">
            {isAvailableTab ? "Check the Our Products tab, or call the shop." : "Please check back later."}
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item, i) => (
            <li
              key={`${activeTab}-${i}`}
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