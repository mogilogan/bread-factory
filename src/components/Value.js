
"use client";

import Image from "next/image";
import React, { useState } from "react";

const Value = () => {
  const [activePopup, setActivePopup] = useState(null);

  const features = [
    { text: "Zero Chemical Policy", src: "assests/svg/no-chemical.svg" },
    { text: "Personalized Cake", src: "assests/svg/cake.svg" },
    { text: "More Flavours", src: "assests/svg/bread.svg" },
  ];

  return (
    <div>
      {/* Feature Buttons */}
      <div className="flex flex-col md:flex-row justify-center items-center h-auto md:h-[400px] gap-10 md:gap-[10%] my-10">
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
            className="flex flex-row items-center justify-between w-[300px] h-[120px] px-8 py-2 cursor-pointer transition-all duration-300 hover:scale-[1.02]"
            style={{
              borderRadius: "66px",
              background: "#e0e0e0",
              boxShadow:
                "inset -8px -8px 16px #5a5a5a, inset 8px 8px 16px #ffffff",
            }}
          >
            <p className="flex justify-center items-center px-4 text-[#433636]">
              {item.text}
            </p>

            <Image
              src={item.src}
              width={70}
              height={70}
              alt={item.text}
            />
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
            className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto scrollbar-hide rounded-2xl bg-white p-6 md:p-8 shadow-2xl"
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
                  At <span className="bread-factory-font">Bread Factory</span>,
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

                <p className="text-center text-gray-700 mt-5 leading-7">
                  <span className="bread-factory-font">Bread Factory</span>
                </p>

                <p className="brand-tagline text-lg md:text-xl text-center">
                  Where flavours and people meet.
                </p>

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

                <p className="font-blackadder text-3xl text-[#c56517] text-center mt-5">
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
                      className="rounded-xl bg-white p-3 border border-gray-100 shadow-sm"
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

                <p className="font-blackadder text-3xl text-[#c56517] text-center mt-5">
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
            <Content />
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
      <p className="font-blackadder text-[80px] text-[#e690da]">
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

      <p className="font-blackadder text-[90px] text-[#8fd4e1]">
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

      <p className="font-blackadder text-[90px] text-[#8be46b]">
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
