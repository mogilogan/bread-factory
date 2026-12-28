"use client";

import Image from "next/image";
import React, { useState } from "react";
import { Lora } from "next/font/google";

const popupFont = Lora({ subsets: ["latin"] });

const Value = () => {
  const [activePopup, setActivePopup] = useState(null);

  const features = [
    { text: "Zero Chemical Policy", src: "/assests/svg/no-chemical.svg",
      base: "#f8eee8", top: "#6b4129", front: "#3B1F0F", back: "#241208" }, // dark chocolate
    { text: "Personalized Cake", src: "/assests/svg/cake.svg",
      base: "#fff0f2", top: "#f2717f", front: "#E63950", back: "#b3233a" }, // strawberry red
    { text: "More Flavours", src: "/assests/svg/bread.svg",
      base: "#f2eefa", top: "#5a3a8c", front: "#30105E", back: "#1f0a40" }, // deep purple
  ];
  return (
    <div>
      {/* Feature Buttons */}
      <div className="flex flex-col md:flex-row justify-center items-center gap-10 md:gap-[7%] pt-6 pb-14">
        {features.map((item, index) => (
          <div
            key={index}
            onClick={() => setActivePopup(index)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setActivePopup(index);
              }
            }}
            role="button"
            tabIndex={0}
            className="group relative w-[320px] h-[160px] cursor-pointer overflow-hidden rounded-full border-2 shadow-[inset_0_-10px_16px_rgba(138,67,16,0.14),0_18px_32px_-14px_rgba(138,67,16,0.4)] transition-all duration-300 hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c56517]"
            style={{ backgroundColor: item.base, borderColor: item.front }}
          >
            {/* 3D poured cream */}
            <svg
              viewBox="0 -16 320 94"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="cream-pour absolute left-0 top-0 h-[94px] w-full drop-shadow-[0_5px_4px_rgba(138,67,16,0.3)]"
            >
              <defs>
                <linearGradient id={`cream-${index}`} gradientUnits="userSpaceOnUse" x1="0" y1="-16" x2="0" y2="66">
                  <stop offset="0%" stopColor={item.top} />
                  <stop offset="50%" stopColor={item.front} />
                  <stop offset="100%" stopColor={item.back} />
                </linearGradient>
              </defs>

              {/* Back drip */}
              <path
                fill={item.back}
                d="M0 -16H320V40C312 40 308 62 299 62S288 36 276 36C262 36 260 44 250 44C242 44 244 72 232 72S222 38 208 38C192 38 184 54 172 54S158 34 146 34C132 34 132 50 120 50S104 36 92 36C82 36 86 74 74 74S62 40 50 40C38 40 30 56 18 56S8 42 0 42Z"
              />
              {/* Front drip */}
              <path
                fill={`url(#cream-${index})`}
                d="M0 -16H320V30C308 30 304 25 294 25C284 25 286 50 276 50C266 50 268 23 256 23C238 23 236 32 222 32C210 32 212 66 200 66C188 66 190 25 176 25C160 25 156 34 140 34C128 34 130 53 119 53C108 53 110 24 96 24C78 24 76 31 62 31C52 31 54 61 43 61C32 61 34 25 22 25C12 25 8 30 0 30Z"
              />
              {/* Glossy highlights */}
              <path
                fill="none"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
                opacity="0.85"
                d="M70 -9C110 -13 150 -5 190 -9S235 -12 250 -9 M38 43Q37 54 42 57 M114 37Q113 46 118 49 M195 45Q194 58 199 62 M271 34Q270 43 275 46"
              />
            </svg>

            {/* Name on top of the cream */}
            <p className="absolute inset-x-0 top-4 whitespace-nowrap text-center font-pacifico text-[20px] leading-7 text-white [text-shadow:0_2px_4px_rgba(59,31,18,0.7)]">
              {item.text}
            </p>
            {/* Icon */}
            <span
              className="absolute bottom-2 left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full border-2 bg-white shadow-md"
              style={{ borderColor: item.back }}
            >
              <Image
                src={item.src}
                width={42}
                height={42}
                alt=""
                className="h-[42px] w-[42px] object-contain transition-transform duration-300 group-hover:scale-110"
              />
            </span>
          </div>
        ))}
      </div>

      {/* Popup Modal */}
      {activePopup !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={() => setActivePopup(null)}
        >
          <div
            className={`${popupFont.className} relative w-full max-w-lg max-h-[85vh] overflow-y-auto scrollbar-hide rounded-2xl bg-[#fff5e4] p-6 md:p-8 shadow-2xl`}
            style={{
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={() => setActivePopup(null)}
              className="absolute right-4 top-3 text-3xl text-gray-600 hover:text-[#c56517] transition-colors"
              aria-label="Close popup"
            >
              &times;
            </button>

            {/* Zero Chemical Policy */}
            {activePopup === 0 && (
              <div className="pt-5">
                <h2 className="text-2xl md:text-3xl font-bold text-center text-[#c56517] mb-6 drop-shadow-sm">
                  Pure Ingredients. Honest Baking. Naturally Delicious.
                </h2>

                <p className="text-gray-700 leading-7 mb-4">
                  At <span className="bread-factory-font text-2xl md:text-3xl">Bread Factory</span>,
                  we believe great taste begins with pure ingredients.
                </p>

                <p className="text-gray-700 leading-7 mb-4">
                  We proudly follow a Zero Chemical Policy, staying committed
                  to baking goodness without added chemical preservatives.
                </p>

                <p className="text-gray-700 leading-7 mb-4">
                  Every product is crafted with care, using quality ingredients
                  and a passion for freshness.
                </p>

                <p className="text-gray-700 leading-7 mb-4">
                  We believe in keeping things simple, natural and honest —
                  because what you enjoy should be as wholesome as it is
                  delicious.
                </p>

                <p className="text-center font-bold text-[#c56517] leading-7 mt-6">
                  No Added Preservatives.
                  <br />
                  Just Pure Baking Goodness.
                </p>

                <div className="text-center text-gray-700 mt-5 leading-7">
                  <span className="bread-factory-font block text-4xl md:text-5xl leading-tight">Bread Factory</span>
                  <p className="brand-tagline text-lg md:text-xl">
                    Where flavours and people meet.
                  </p>
                </div>

                <p className="text-center font-semibold text-[#c56517] mt-3">
                  Freshness You Can Trust, Taste You’ll Love!
                </p>
              </div>
            )}

            {/* Personalized Cake */}
            {activePopup === 1 && (
              <div className="pt-5">
                <h2 className="text-2xl md:text-3xl font-bold text-center text-[#c56517] mb-3 drop-shadow-sm">
                  Personalized Cake
                </h2>

                <h3 className="text-center text-lg font-semibold text-[#433636] mb-6">
                  – Made Just for Your Special Moments!
                </h3>

                <p className="text-gray-700 leading-7 mb-4">
                  Celebrate life's precious moments with beautifully crafted
                  personalized cakes.
                </p>

                <p className="text-gray-700 leading-7 mb-4">
                  From custom designs and photo prints to unique flavours and
                  heartfelt messages, every cake is thoughtfully created to
                  reflect your ideas and make your celebrations truly
                  unforgettable.
                </p>

                <p className="text-gray-700 leading-7 mb-4">
                  Simply share a picture of the cake you have in mind, and
                  we'll recreate it to match your expectations!
                </p>

                <p className="text-center font-bold text-[#c56517] leading-7 mt-6">
                  Your Idea, Our Creativity, A Cake to Remember!
                </p>

                <p className="font-blackadder text-4xl md:text-5xl leading-tight text-[#c56517] text-center mt-5">
                  Bread Factory
                </p>

                <p className="brand-tagline text-lg md:text-xl text-center">
                  Where flavours and people meet.
                </p>
              </div>
            )}

            {/* More Flavours */}
            {activePopup === 2 && (
              <div className="pt-8 pb-6 px-2">
                <h2 className="text-2xl md:text-3xl font-bold text-center text-[#c56517] mb-4 drop-shadow-sm">
                  Explore Our Delicious Cake Flavours
                </h2>

                <p className="text-lg font-semibold text-center mb-4 text-[#433636]">
                  Every flavour tells a delicious story!
                </p>

                <p className="text-gray-700 leading-7 text-center mb-5">
                  At Bread Factory, we bring you an irresistible collection
                  of cakes crafted to delight every taste bud. From timeless
                  classics to rich, indulgent creations, our wide range of
                  flavours makes every celebration extra special.
                </p>

                <h3 className="text-xl font-bold text-center mb-4 text-[#c56517]">
                  Our Flavours
                </h3>

                <ul className="grid grid-cols-2 gap-3 text-center text-gray-700">
                  {[
                    "Belgium Chocolate",
                    "Choco Velvet",
                    "Oreo",
                    "KitKat",
                    "Ferrero Rocher",
                    "Lotus Biscoff",
                    "Pineapple",
                    "Strawberry",
                    "Blueberry",
                    "White Truffle",
                    "Irish Coffee",
                    "Milk Chocolate Truffle",
                    "Chocolate Almond",
                  ].map((flavour) => (
                    <li
                      key={flavour}
                      className="rounded-xl bg-[#fffaf0] p-3 border border-[#f5dfba] text-[#4a2414] shadow-sm"
                    >
                      {flavour}
                    </li>
                  ))}
                </ul>

                <p className="font-semibold text-center mt-5 text-[#433636]">
                  And many more.....
                </p>

                <p className="text-gray-700 leading-7 text-center mt-4">
                  Bread Factory has the perfect cake to make every joyous
                  moment memorable.
                </p>

                <p className="font-blackadder text-4xl md:text-5xl leading-tight text-[#c56517] text-center mt-5">
                  Bread Factory
                </p>

                <p className="brand-tagline text-lg md:text-xl text-center">
                  Where flavours and people meet.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Existing Marquee */}
      <div className="z-2">
        <div className="marqueeContainer">
          <div className="marqueeContent">
            <div className="marqueeGroup">
              <Content />
            </div>
            <div className="marqueeGroup" aria-hidden="true">
              <Content />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Content = () => {
  const icons = [
    "bread",
    "cake",
    "cookie",
    "cupcake",
    "donut",
    "icecream",
    "muffin",
    "sand",
  ];

  return (
    <>
      <p className="font-blackadder text-[80px] text-[#fff5e4]">
        Bread Factory
      </p>

      {icons.map((icon) => (
        <Image
          key={`first-${icon}`}
          src={`/assests/svg/marquee/${icon}.svg`}
          alt={icon}
          width={80}
          height={80}
        />
      ))}

      <p className="font-blackadder text-[90px] text-[#fff5e4]">
        Bread Factory
      </p>

      {icons.map((icon) => (
        <Image
          key={`second-${icon}`}
          src={`/assests/svg/marquee/${icon}.svg`}
          alt={icon}
          width={80}
          height={80}
        />
      ))}

      <p className="font-blackadder text-[90px] text-[#fff5e4]">
        Bread Factory
      </p>

      {icons.map((icon) => (
        <Image
          key={`third-${icon}`}
          src={`/assests/svg/marquee/${icon}.svg`}
          alt={icon}
          width={80}
          height={80}
        />
      ))}
    </>
  );
};

export default Value;