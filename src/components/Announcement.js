
"use client";
import { useEffect, useRef, useState } from "react";
import { useAnnouncement } from "./AnnouncementContext";

// Image-only popup with smooth native horizontal scrolling. Open/closed
// state now lives in AnnouncementContext (shared with Nav's reopen button)
// instead of being managed internally.
const Announcement = () => {
  const { images, open, closeAnnouncement } = useAnnouncement();
  const [index, setIndex] = useState(0);
  const track = useRef(null);

  useEffect(() => {
    if (open) setIndex(0);
  }, [open]);

  if (!images || images.length === 0 || !open) return null;

  const dismiss = () => {
    closeAnnouncement();
  };

  const hasMultiple = images.length > 1;

  // Smoothly slide to the selected image
  const goTo = (i) => {
    const el = track.current;
    if (!el) return;

    el.scrollTo({
      left: i * el.clientWidth,
      behavior: "smooth",
    });
  };

  const goPrev = () => {
    goTo((index - 1 + images.length) % images.length);
  };

  const goNext = () => {
    goTo((index + 1) % images.length);
  };

  const handleArrowClick = (e, action) => {
    e.stopPropagation();
    action();
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 py-8 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]"
      onClick={dismiss}
      role="dialog"
      aria-modal="true"
      aria-label="Shop offer"
    >
      <div
        className="relative w-full max-w-md animate-[popIn_0.25s_ease-out]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative overflow-hidden rounded-2xl bg-[#fffaf0] shadow-2xl ring-1 ring-black/5">

          <button
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className="absolute right-2 top-2 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/35 text-lg font-light leading-none text-white backdrop-blur-sm transition-colors hover:bg-black/55"
          >
            &times;
          </button>

          {/* Image slider */}
          <ul
            ref={track}
            onScroll={(e) => {
              const el = e.currentTarget;
              if (el.clientWidth > 0) {
                setIndex(
                  Math.round(el.scrollLeft / el.clientWidth)
                );
              }
            }}
            className="scrollbar-hide flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
            style={{
              WebkitOverflowScrolling: "touch",
              scrollBehavior: "smooth",
            }}
          >
            {images.map((image, i) => (
              <li
                key={i}
                className="flex w-full shrink-0 snap-start items-center justify-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={image}
                  alt={`Offer image ${i + 1}`}
                  className="max-h-[80vh] w-full select-none object-contain bg-[#fffaf0]"
                  draggable={false}
                />
              </li>
            ))}
          </ul>

          {hasMultiple && (
            <>
              {/* Desktop navigation arrows */}
              <button
                type="button"
                onClick={(e) => handleArrowClick(e, goPrev)}
                aria-label="Previous offer image"
                className="absolute left-2 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/50 active:scale-95 sm:flex"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </button>

              <button
                type="button"
                onClick={(e) => handleArrowClick(e, goNext)}
                aria-label="Next offer image"
                className="absolute right-2 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition-colors hover:bg-black/50 active:scale-95 sm:flex"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </button>
            </>
          )}
        </div>

        {/* Mobile navigation dots */}
        {hasMultiple && (
          <div className="mt-3 flex items-center justify-center gap-1.5 sm:hidden">
            {images.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Show offer image ${i + 1} of ${images.length}`}
                className={`h-2 w-2 cursor-pointer rounded-full transition-all ${
                  i === index
                    ? "w-4 bg-white"
                    : "bg-white/40"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes popIn {
          from {
            opacity: 0;
            transform: scale(0.92) translateY(8px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Announcement;