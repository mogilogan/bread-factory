"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAnnouncement } from "./AnnouncementContext";

const links = [
  { href: "/", label: "Home" },
  { href: "/available", label: "Shelf" },
  { href: "/catalog", label: "Cake Catalog" },
  { href: "/location", label: "Location" },
  { href: "/contact", label: "Contact Us" },
];
const Nav = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";
  const { openAnnouncement } = useAnnouncement();

  useEffect(() => {
    // rAF-throttled: without this, a scroll fires setScrolled on every pixel,
    // which was retriggering the header's shadow transition repeatedly during
    // fast or "rubber-band" scrolling — that repaint churn is what let page
    // content behind the header flash through it for a frame.
    let ticking = false;
    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setScrolled(window.scrollY > 100);
        ticking = false;
      });
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      id="mynav"
      // isolate: gives the header its own stacking context, so nothing on the
      // page below it — however it's positioned or transformed — can ever
      // render above it, regardless of z-index games elsewhere.
      // z-50 (was z-10): matches/exceeds the highest z-index used elsewhere
      // on the site (modals, the floating cart button), so the header always
      // wins any overlap.
      // transition-shadow (was transition-all): only the shadow animates now,
      // so the background/border never participate in a transition that
      // could visibly lag during scroll.
      className={`sticky top-0 z-50 isolate border-b-[3px] border-[#c56517] bg-[#fff5e4] transition-shadow duration-200 focus-within:translate-y-0 ${
        scrolled ? "shadow-[0_6px_20px_rgba(197,101,23,0.2)]" : ""
      }`}
    >
      <nav className="flex h-20 w-full items-center justify-between px-4 lg:px-6">
        <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-2">
          <Image src="/assests/logo.png" alt="Bread Factory logo" width={56} height={56} />
          {(!isHome || scrolled) && (
            <span className="whitespace-nowrap font-blackadder text-3xl text-[#c56517] sm:text-4xl">
              Bread Factory
            </span>
          )}
        </Link>

        <ul className="hidden gap-3 md:flex">
          {links.map(({ href, label }) => (
            <React.Fragment key={href}>
              {href === "/location" && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openAnnouncement();
                    }}
                    className="block cursor-pointer rounded-full border border-transparent px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#3b1f12] transition-colors duration-300 hover:border-[#c56517] hover:text-[#a8520f]"
                  >
                    Announcement
                  </button>
                </li>
              )}
              <li>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : undefined}
                  className={`block rounded-full border px-5 py-2.5 text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300 ${
                    pathname === href
                      ? "border-[#a8520f] bg-[#a8520f] text-white"
                      : "border-transparent text-[#3b1f12] hover:border-[#c56517] hover:text-[#a8520f]"
                  }`}
                >
                  {label}
                </Link>
              </li>
            </React.Fragment>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label="Toggle menu"
          className="flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-1.5 md:hidden"
        >
          <span className={`h-0.5 w-6 bg-[#a8520f] transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
          <span className={`h-0.5 w-6 bg-[#a8520f] transition-opacity ${open ? "opacity-0" : ""}`} />
          <span className={`h-0.5 w-6 bg-[#a8520f] transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
        </button>
      </nav>

      {open && (
        <ul className="absolute left-0 top-full z-50 w-full border-b-[3px] border-[#c56517] bg-[#fff5e4] px-4 py-3 shadow-lg md:hidden">
          {links.map(({ href, label }) => (
            <React.Fragment key={href}>
              {href === "/location" && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      openAnnouncement();
                    }}
                    className="block w-full cursor-pointer rounded-full px-5 py-3 text-left text-sm font-semibold uppercase tracking-[0.12em] text-[#3b1f12]"
                  >
                    Announcement
                  </button>
                </li>
              )}
              <li>
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-full px-5 py-3 text-sm font-semibold uppercase tracking-[0.12em] ${
                    pathname === href ? "bg-[#a8520f] text-white" : "text-[#3b1f12]"
                  }`}
                >
                  {label}
                </Link>
              </li>
            </React.Fragment>
          ))}
        </ul>
      )}
    </header>
  );
};

export default Nav;