
"use client";

import { useState } from "react";

export default function AvailableTabs({
  availableItems,
  otherProducts,
}) {
  const [activeTab, setActiveTab] = useState("available");

  const items =
    activeTab === "available"
      ? availableItems
      : otherProducts;

  return (
    <div className="w-full">

      {/* TAB NAVIGATION */}

      <div className="mb-8 flex justify-center">

        <div className="flex w-full max-w-md rounded-full border border-[#c56517] bg-[#fff5e4] p-1.5 shadow-sm">

          <button
            onClick={() => setActiveTab("available")}
            className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition-all duration-300 sm:text-base ${
              activeTab === "available"
                ? "bg-[#1E3A8A] text-white shadow-md"
                : "text-[#3b1f12] hover:bg-[#f4dfc2]"
            }`}
          >
            Available Today
          </button>

          <button
            onClick={() => setActiveTab("products")}
            className={`flex-1 rounded-full px-4 py-3 text-sm font-semibold transition-all duration-300 sm:text-base ${
              activeTab === "products"
                ? "bg-[#1E3A8A] text-white shadow-md"
                : "text-[#3b1f12] hover:bg-[#f4dfc2]"
            }`}
          >
            Our Products
          </button>

        </div>

      </div>

      {/* SECTION HEADING */}

      <h1 className="mb-8 text-center text-3xl font-bold text-[#1E3A8A]">
        {activeTab === "available"
          ? "Available Today at Shop"
          : "Our Products"}
      </h1>

      {/* PRODUCT GRID */}

      {items.length === 0 ? (

        <p className="text-center text-[#3b1f12]">
          {activeTab === "available"
            ? "Nothing is available today. Please check our products."
            : "No products found."}
        </p>

      ) : (

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

          {items.map((item, i) => (

            <li
              key={`${activeTab}-${i}`}
              className="rounded-2xl border-2 border-[#c56517] bg-[#fff5e4] p-5"
            >

              {activeTab === "available" && (

                <span className="mb-3 inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">

                  <span className="h-2 w-2 rounded-full bg-green-600" />

                  Available Today

                </span>

              )}

              <p className="text-lg font-semibold text-[#3b1f12]">
                {item.name}
              </p>

              {item.price && (
                <p className="text-[#a8520f]">
                  ₹{item.price}
                </p>
              )}

            </li>

          ))}

        </ul>

      )}

    </div>
  );
}
