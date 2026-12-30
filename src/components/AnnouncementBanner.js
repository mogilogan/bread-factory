"use client";
import { useEffect, useRef, useState } from "react";

const ROTATE_MS = 4500; // time between messages, in milliseconds

// Text-only strip, pinned right under the nav bar. Cycles through every
// active row that has a message, auto-advancing with a smooth native
// scroll (same scroll-snap approach as CakeSlider). On phones it's also
// swipeable -- native momentum scrolling, no manual drag math. Dots are
// shown on every screen size.
const DOT_SLOT = 14; // px width reserved per dot in the windowed strip below
const VISIBLE_DOTS = 5; // how many dots are shown at once, same idea as CakeSlider

const AnnouncementBanner = ({ messages }) => {
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const [touching, setTouching] = useState(false);

  // Number of the first dot in the visible window (CakeSlider-style)
  const [start, setStart] = useState(0);

  const hasMultiple = messages && messages.length > 1;

  useEffect(() => {
    if (!messages) return;
    const maxStart = Math.max(messages.length - VISIBLE_DOTS, 0);
    setStart((s) => {
      const moved = Math.min(Math.max(s, index - 3), index - 1);
      return Math.min(Math.max(moved, 0), maxStart);
    });
  }, [index, messages]);

  // Slide to a message by its number, starting from 0
  const goTo = (i) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  // Auto-advance: go to the next message, wrapping back to the start
  useEffect(() => {
    if (!hasMultiple || touching) return;
    const timer = setTimeout(() => {
      goTo((index + 1) % messages.length);
    }, ROTATE_MS);
    return () => clearTimeout(timer);
  }, [index, hasMultiple, touching, messages]);

  if (!messages || messages.length === 0) return null;

  return (
    <div className="sticky top-20 z-40 bg-gradient-to-r from-[#8a4109] via-[#a8520f] to-[#8a4109] py-2.5 shadow-sm">
      <div className="mx-auto max-w-5xl">
        <ul
          ref={track}
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
          onTouchStart={() => setTouching(true)}
          onTouchEnd={() => setTouching(false)}
          onTouchCancel={() => setTouching(false)}
          className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto"
        >
          {messages.map((msg, i) => (
            <li
              key={i}
              className="flex w-full shrink-0 snap-start items-center justify-center gap-2 px-6 sm:gap-3"
            >
              <span
                aria-hidden="true"
                className="hidden shrink-0 text-base leading-none sm:inline"
              >
              </span>
              <p className="select-none text-center text-[12.5px] font-semibold tracking-wide text-white sm:text-sm">
                {msg}
              </p>
              <span
                aria-hidden="true"
                className="hidden shrink-0 text-base leading-none sm:inline"
              >
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Dots: only 5 visible at once, the rest fade out at the edges --
          same windowing idea as CakeSlider's dot strip. */}
      {hasMultiple && (
        <div
          className="mx-auto mt-1.5 overflow-hidden"
          style={{ width: VISIBLE_DOTS * DOT_SLOT }}
        >
          <div
            className="flex items-center transition-transform duration-300"
            style={{ transform: `translateX(-${start * DOT_SLOT}px)` }}
          >
            {messages.map((_, i) => {
              const inView = i >= start && i < start + VISIBLE_DOTS;
              const hasMore =
                (i === start && start > 0) ||
                (i === start + VISIBLE_DOTS - 1 && i < messages.length - 1);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  tabIndex={inView ? 0 : -1}
                  aria-hidden={!inView}
                  aria-label={`Show announcement ${i + 1} of ${messages.length}`}
                  className="flex h-4 shrink-0 cursor-pointer items-center justify-center"
                  style={{ width: DOT_SLOT }}
                >
                  <span
                    className={`block h-1.5 rounded-full transition-all ${
                      i === index ? "w-4 bg-white" : "w-1.5 bg-white/40"
                    } ${hasMore ? "scale-50 opacity-60" : ""}`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnouncementBanner;