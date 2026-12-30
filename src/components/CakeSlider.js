"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// To change photos: put the file in public/assests/slider/ and edit this list.
const photos = [
  "Customized birthday doll cakes",
  "Lotus Biscoff Delight",
  "Customized engagement cake",
  "Customized car cake",
  "Customized celebration cake for a doctor",
  "Customized birthday cake with purple flowers",
  "Customized bento cake",
  "Customized Belgium chocolate birthday cake",
  "Customized Mickey Mouse birthday cake",
  "Customized Avalancho cake",
  "Choco sanlia",
  "Customized moon and stars birthday cake",
  "Customized birthday cake with red ribbons",
  "Customized birthday cake with gold leaf",
  "Moist Choco Almond Cake",
].map((alt, i) => ({
  alt,
  src: `/assests/slider/cake-${String(i + 1).padStart(2, "0")}.webp`,
}));

const DELAY = 3000; // time between slides, in milliseconds
const PER_VIEW = 3; // photos visible at once on a computer

export default function CakeSlider() {
  const track = useRef(null);
  const [position, setPosition] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);

    // Number of the first dot in view
  const [start, setStart] = useState(0);

  useEffect(() => {
    const maxStart = photos.length - PER_VIEW - 4;
    setStart((s) => {
      const moved = Math.min(Math.max(s, position - 3), position - 1);
      return Math.min(Math.max(moved, 0), maxStart);
    });
  }, [position]);

  // Slide to a photo by its number, starting from 0
  const goTo = (index) => {
    const el = track.current;
    el.scrollTo({ left: index * el.children[0].offsetWidth, behavior: "smooth" });
  };

  // Auto-slide: go to the next photo, or back to the start at the end
  const next = () => {
    const el = track.current;
    const atEnd = el.scrollLeft >= el.scrollWidth - el.clientWidth - 5;
    goTo(atEnd ? 0 : position + 1);
  };

  // Don't auto-play for people who turned off motion on their device
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  // "position" is a dependency so the timer restarts after a manual slide
  useEffect(() => {
    if (!playing || hovered || focused || touching) return;
    const timer = setTimeout(next, DELAY);
    return () => clearTimeout(timer);
  }, [position, playing, hovered, focused, touching]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Our cakes"
      className="mx-auto my-8 w-[92%] max-w-6xl"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
    >
      <ul
        ref={track}
        tabIndex={0}
        onScroll={(e) =>
          setPosition(Math.round(e.currentTarget.scrollLeft / e.currentTarget.children[0].offsetWidth))
        }
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
        className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto"
      >
        {photos.map((photo, i) => (
          <li key={photo.src} className="w-full shrink-0 snap-start px-2 sm:w-1/2 lg:w-1/3">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={900}
              height={900}
              sizes="(min-width: 1024px) 384px, (min-width: 640px) 46vw, 92vw"
              loading={i < 3 ? "eager" : "lazy"}
              className="h-auto w-full rounded-2xl"
            />
          </li>
        ))}
      </ul>

      
                  {/* Dots: computers only, Instagram style */}
      <div className="mx-auto mt-4 hidden w-[120px] overflow-hidden lg:block">
        <div
          className="flex transition-transform duration-300"
          style={{ transform: `translateX(-${start * 24}px)` }}
        >
          {photos.slice(0, photos.length - PER_VIEW + 1).map((photo, i) => {
            const inView = i >= start && i < start + 5;
            const hasMore =
              (i === start && start > 0) ||
              (i === start + 4 && i < photos.length - PER_VIEW);
            return (
              <button
                key={photo.src}
                type="button"
                onClick={() => goTo(i)}
                tabIndex={inView ? 0 : -1}
                aria-hidden={!inView}
                aria-label={`Go to photo ${i + 1}`}
                aria-current={position === i}
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center"
              >
                <span
                  className={`block h-3 w-3 rounded-full transition-transform ${
                    position === i ? "bg-[#a8520f]" : "bg-[#e8cba8]"
                  } ${hasMore ? "scale-50" : ""}`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}